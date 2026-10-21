// Cloudflare Pages Function → endpoint: /api/works/:slug/pages/:file
// Serves one single-page PDF of a work; the whole work is never served.

import { SAFE_NAME, failure, fromOrigin, notFound, type ReaderEnv } from "../../../../lib/origin";

export const onRequestGet: PagesFunction<ReaderEnv, "slug" | "file"> = async ({ env, params }) => {
    const slug = String(params.slug);
    const file = String(params.file);
    if (!SAFE_NAME.test(slug) || !file.endsWith(".pdf") || !SAFE_NAME.test(file.slice(0, -4))) {
        return notFound();
    }

    let res: Response;
    try {
        res = await fromOrigin(env, `works/${slug}/pages/${file}`);
    } catch (err) {
        return failure(`page ${slug}/${file}`, err);
    }
    if (res.status === 404) return notFound();
    if (!res.ok) return failure(`page ${slug}/${file}`, `origin responded ${res.status}`);

    return new Response(res.body, {
        headers: { "Content-Type": "application/pdf", "Cache-Control": "private, max-age=3600" },
    });
};
