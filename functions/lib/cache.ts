// Shared by the GitHub Functions. Exports no request handler, so it is not a route.

type CacheContext = Pick<EventContext<unknown, string, unknown>, "request" | "waitUntil">;

// A Function's response is never cached at the edge on its own, so without this
// every request reached GitHub, and a client in a loop could use up the token's
// hourly limit. Answers from the data center's cache for as long as the response's
// Cache-Control allows; only a successful response is kept, so a failure isn't
// served for that long.
export async function cached(context: CacheContext, build: () => Promise<Response>): Promise<Response> {
    // The path alone is the key: no endpoint reads the query string, and a varied
    // one would otherwise get past the cache.
    const url = new URL(context.request.url);
    const key = new Request(url.origin + url.pathname);

    const cache = caches.default;
    const hit = await cache.match(key);
    if (hit) return hit;

    const res = await build();
    if (res.ok) context.waitUntil(cache.put(key, res.clone()));
    return res;
}
