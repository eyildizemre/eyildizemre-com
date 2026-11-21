import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { originContent } from "./useOrigin";

const parse = (text: string) => {
    const data: unknown = JSON.parse(text);
    return Array.isArray(data) ? data : null;
};

// A new instance stands for a new page load; the last copy outlives it
const fresh = () => originContent("list.json", parse);

let stored: Map<string, string>;

function respond(body: string, status = 200) {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(body, { status })));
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

test("the origin's content is used and kept as the last copy", async () => {
    respond("[1]");
    const content = fresh();
    expect(await content.load()).toEqual([1]);
    expect(content.current()).toEqual([1]);
    expect(stored.get("content:list.json")).toBe("[1]");
});

test("when the origin fails, the last copy is used", async () => {
    respond("[1]");
    await fresh().load();
    respond("", 530);
    expect(await fresh().load()).toEqual([1]);
});

test("malformed content doesn't replace the last copy", async () => {
    respond("[1]");
    await fresh().load();
    respond("{}");
    expect(await fresh().load()).toEqual([1]);
    respond("<html>");
    expect(await fresh().load()).toEqual([1]);
});

test("with no last copy, a failure gives null", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("network"); }));
    expect(await fresh().load()).toBeNull();
});

test("one request per page load, and a failure is retried", async () => {
    respond("", 530);
    const content = fresh();
    expect(await content.load()).toBeNull();
    respond("[1]");
    expect(await content.load()).toEqual([1]);
    expect(await content.load()).toEqual([1]);
    expect(fetch).toHaveBeenCalledTimes(1);
});

test("a server that never answers counts as a failure", async () => {
    respond("[1]");
    await fresh().load();
    const timeout = new AbortController();
    vi.spyOn(AbortSignal, "timeout").mockReturnValue(timeout.signal);
    vi.stubGlobal("fetch", vi.fn((_url: string, init: RequestInit) => new Promise((_, reject) => {
        init.signal?.addEventListener("abort", () => reject(init.signal?.reason));
    })));
    const pending = fresh().load();
    timeout.abort(new DOMException("timed out", "TimeoutError"));
    expect(await pending).toEqual([1]);
});
