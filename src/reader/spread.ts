// Which pages are on screen. On wide screens pages sit in book order: page 1
// alone on the right, then 2–3, 4–5, …; a last even page stands alone on the left.

export interface Spread {
    // left to right
    pages: number[];
    // the side a lone page sits on in a two-page spread
    lone: "left" | "right" | null;
}

export function spreadOf(page: number, count: number, twoUp: boolean): Spread {
    if (!twoUp) return { pages: [page], lone: null };
    if (page === 1) return { pages: [1], lone: "right" };
    const left = page - (page % 2);
    return left < count ? { pages: [left, left + 1], lone: null } : { pages: [left], lone: "left" };
}

// The first page of the next or previous spread; the same page at either end
export function step(page: number, count: number, twoUp: boolean, dir: 1 | -1): number {
    const { pages } = spreadOf(page, count, twoUp);
    const next = dir === 1 ? pages[pages.length - 1] + 1 : pages[0] - 1;
    return next >= 1 && next <= count ? spreadOf(next, count, twoUp).pages[0] : page;
}

// The page a typed number names, kept within the work; null if it names none
export function parsePage(text: string, count: number): number | null {
    const digits = text.trim();
    if (!/^\d+$/.test(digits)) return null;
    return Math.min(Math.max(Number(digits), 1), count);
}
