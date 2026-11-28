// Cloudflare Pages Function → /sitemap.xml
// The site's pages for crawlers: the links on a page appear only once its script
// has run, so a crawler that doesn't run it would find nothing past the home page.
// Built on each request, so a work added to works.json is listed without a commit.

import { STATIC_PAGES } from "./lib/pages";
import { listedSlugs } from "./lib/works";

const SITE = "https://eyildizemre.com";

export const onRequestGet: PagesFunction = async () => {
    let paths: string[];
    try {
        const [code, works] = await Promise.all([listedSlugs("github"), listedSlugs("creative")]);
        // encodeURIComponent also leaves no & or < to escape for XML
        paths = [
            ...STATIC_PAGES,
            ...code.map((slug) => `/code/${encodeURIComponent(slug)}`),
            ...works.map((slug) => `/works/${encodeURIComponent(slug)}`),
        ];
    } catch {
        return new Response("Sitemap unavailable", {
            status: 502,
            headers: { "Content-Type": "text/plain" },
        });
    }

    // Addresses only: crawlers ignore priority and changefreq, and there is no
    // reliable date to give as lastmod
    const urls = paths.map((path) => `  <url><loc>${SITE}${path}</loc></url>`).join("\n");
    const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

    return new Response(body, {
        headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
        },
    });
};
