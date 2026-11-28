// Runs before every request that public/_routes.json doesn't exclude.
// _redirects answers every unknown path with index.html and a 200, so a missing
// page looked like a real one to anything reading the status. This keeps the
// same page (the app still shows NotFound) but sends it with a 404.

import { matchPage } from "./lib/pages";
import { listedSlugs } from "./lib/works";

async function isPage(path: string): Promise<boolean> {
    const page = matchPage(path);
    if (!page) return false;
    if (page.kind === "static") return true;
    try {
        return (await listedSlugs(page.type)).includes(page.slug);
    } catch {
        // Without the list, the app shows its own "couldn't load" message; not a 404
        return true;
    }
}

export const onRequest: PagesFunction = async ({ request, next }) => {
    if (await isPage(new URL(request.url).pathname)) return next();

    const res = await next();
    // A real file or an API answer passes as it is; only the index.html fallback is HTML
    if (!res.headers.get("Content-Type")?.includes("text/html")) return res;
    return new Response(res.body, { status: 404, headers: res.headers });
};
