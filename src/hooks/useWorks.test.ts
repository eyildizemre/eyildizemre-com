import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { fetchWorks } from "./useWorks";

const work = {
    slug: "migr",
    title: "migr",
    description: { en: "Moves a Linux setup.", tr: "Bir Linux kurulumunu taşır." },
    type: "github",
    status: "completed",
    current: true,
    tags: ["C"],
    year: 2026,
    links: {},
};

let stored: Map<string, string>;

function respond(body: unknown, status = 200) {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(body), { status })));
}

beforeEach(() => {
    stored = new Map();
    vi.stubGlobal("localStorage", {
        getItem: (key: string) => stored.get(key) ?? null,
        setItem: (key: string, value: string) => { stored.set(key, value); },
    });
    vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

test("the origin's list is used and kept as the last copy", async () => {
    respond([work]);
    expect(await fetchWorks()).toEqual([work]);
    expect(stored.size).toBe(1);
});

test("when the origin fails, the last copy is used", async () => {
    respond([work]);
    await fetchWorks();
    respond({}, 530);
    expect(await fetchWorks()).toEqual([work]);
});

test("a malformed list doesn't replace the last copy", async () => {
    respond([work]);
    await fetchWorks();
    respond([{ slug: "broken" }]);
    expect(await fetchWorks()).toEqual([work]);
});

test("with no last copy, a failure gives null", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("network"); }));
    expect(await fetchWorks()).toBeNull();
});
