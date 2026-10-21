import { beforeEach, expect, test, vi } from "vitest";
import { loadPage, savePage } from "./position";

beforeEach(() => {
    const items = new Map<string, string>();
    vi.stubGlobal("localStorage", {
        getItem: (k: string) => items.get(k) ?? null,
        setItem: (k: string, v: string) => items.set(k, v),
        removeItem: (k: string) => items.delete(k),
    });
});

test("a work opens where it was left", () => {
    savePage("yad", 37);
    expect(loadPage("yad", 53)).toBe(37);
    expect(loadPage("panorama", 3)).toBe(1);
});

test("going back to the start forgets the page", () => {
    savePage("yad", 37);
    savePage("yad", 1);
    expect(localStorage.getItem("reader-page:yad")).toBeNull();
});

test("a page past a shortened work's end opens its last page", () => {
    savePage("yad", 60);
    expect(loadPage("yad", 53)).toBe(53);
});

test("blocked storage opens the first page", () => {
    vi.stubGlobal("localStorage", undefined);
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(loadPage("yad", 53)).toBe(1);
});
