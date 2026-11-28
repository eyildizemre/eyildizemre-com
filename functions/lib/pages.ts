// The site's page addresses, for the middleware's 404s. Exports no request handler, so it is not a route.
// Mirrors the routes in src/App.tsx: a page added there needs adding here too.

import type { Work } from "../../src/types";

export type PageMatch =
    | { kind: "static" }
    | { kind: "detail"; type: Work["type"]; slug: string };

export const STATIC_PAGES = new Set(["/", "/works", "/code", "/about"]);
const DETAIL_PAGE = /^\/(works|code)\/([^/]+)$/i;

// Which page a path asks for, or null when it names none. A detail page exists
// only if its slug is listed, which the caller checks against works.json.
// Like the router, the route part ignores case; the slug keeps it, as the app's lookup does.
export function matchPage(path: string): PageMatch | null {
    const trimmed = path.length > 1 ? path.replace(/\/+$/, "") : path; // the router ignores a trailing slash
    if (STATIC_PAGES.has(trimmed.toLowerCase())) return { kind: "static" };

    const detail = DETAIL_PAGE.exec(trimmed);
    if (!detail) return null;
    try {
        return {
            kind: "detail",
            type: detail[1].toLowerCase() === "code" ? "github" : "creative",
            slug: decodeURIComponent(detail[2]),
        };
    } catch {
        return null; // a malformed %-escape names no slug
    }
}
