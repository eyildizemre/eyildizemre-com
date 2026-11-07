import type { Work } from "../types";

// The server holding the site's content, behind Cloudflare's cache
export const CONTENT_ORIGIN = "https://origin.eyildizemre.com";

const isString = (value: unknown): value is string => typeof value === "string";

function isWork(value: unknown): value is Work {
    if (typeof value !== "object" || value === null) return false;
    const w = value as Record<string, unknown>;
    const description = w.description as Record<string, unknown> | null | undefined;
    return isString(w.slug)
        && isString(w.title)
        && isString(description?.tr)
        && isString(description?.en)
        && (w.type === "github" || w.type === "creative")
        && (w.status === "active" || w.status === "completed" || w.status === "planned")
        && typeof w.current === "boolean"
        && Array.isArray(w.tags) && w.tags.every(isString)
        && typeof w.year === "number"
        && typeof w.links === "object" && w.links !== null;
}

// The list is edited by hand on the server, so a mistake there must not reach
// the pages: anything that isn't a list of works is rejected as a whole
export function parseWorks(data: unknown): Work[] | null {
    return Array.isArray(data) && data.every(isWork) ? data : null;
}
