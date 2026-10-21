import { parsePage } from "./spread";

// The last page read of each work, kept in this browser. Page 1 is never
// kept: a reader back at the start is no different from a first visit.

const key = (slug: string) => `reader-page:${slug}`;

// The page to open a work at; a stored page past a shortened work's end goes to its end
export function loadPage(slug: string, count: number): number {
    try {
        return parsePage(localStorage.getItem(key(slug)) ?? "", count) ?? 1;
    } catch (err) {
        console.warn(`loadPage: ${slug} not read`, err);
        return 1;
    }
}

export function savePage(slug: string, page: number) {
    try {
        if (page > 1) localStorage.setItem(key(slug), String(page));
        else localStorage.removeItem(key(slug));
    } catch (err) {
        console.warn(`savePage: ${slug} couldn't write`, err);
    }
}
