// Cloudflare Pages Function → endpoint: /api/works/:slug/manifest

import { SAFE_NAME, failure, fromOrigin, notFound, type ReaderEnv } from "../../../lib/origin";

export const onRequestGet: PagesFunction<ReaderEnv, "slug"> = async ({ env, params }) => {
    const slug = String(params.slug);
    if (!SAFE_NAME.test(slug)) return notFound();

    let res: Response;
    try {
        res = await fromOrigin(env, `works/${slug}/manifest.json`);
    } catch (err) {
        return failure(`manifest ${slug}`, err);
    }
    if (res.status === 404) return notFound();
    if (!res.ok) return failure(`manifest ${slug}`, `origin responded ${res.status}`);

    return new Response(res.body, {
        headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=300" },
    });
};
