import { useEffect, useState } from "react";
import { CONTENT_ORIGIN } from "../data/origin";

// In development Vite forwards /origin to the local copy (npm run origin)
const BASE = import.meta.env.DEV ? "/origin" : CONTENT_ORIGIN;

// A server that accepts the request but never answers would otherwise leave
// the page empty; past this, the request counts as failed
const TIMEOUT_MS = 8000;

export type OriginState<T> = T | "loading" | "unavailable";

// One file on the origin server
export interface OriginContent<T> {
    // The content once this page has loaded it, else null
    current(): T | null;
    // One request per page load, shared by every caller. A failure is retried
    // on the next call.
    load(): Promise<T | null>;
}

// Content is edited by hand on the server, so a mistake there must not reach
// the pages: parse rejects the file by returning null or throwing.
export function originContent<T>(path: string, parse: (text: string) => T | null): OriginContent<T> {
    // The last good copy this browser received, for when the origin can't be reached
    const key = `content:${path}`;
    let loaded: T | null = null;
    let pending: Promise<T | null> | null = null;

    function save(text: string) {
        try {
            localStorage.setItem(key, text);
        } catch (err) {
            console.warn(`${path}: couldn't keep a copy`, err);
        }
    }

    function lastCopy(): T | null {
        try {
            const stored = localStorage.getItem(key);
            return stored === null ? null : parse(stored);
        } catch {
            return null;
        }
    }

    // The origin's content, else the last good copy, else null
    async function fetchContent(): Promise<T | null> {
        try {
            const res = await fetch(`${BASE}/${path}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const text = await res.text();
            const content = parse(text);
            if (content === null) throw new Error("malformed content");
            save(text);
            return content;
        } catch (err) {
            console.warn(`${path}: origin unavailable, using the last copy`, err);
            return lastCopy();
        }
    }

    return {
        current: () => loaded,
        load() {
            pending ??= fetchContent().then((content) => {
                if (content !== null) loaded = content;
                else pending = null;
                return content;
            });
            return pending;
        },
    };
}

export function useOrigin<T>(content: OriginContent<T>): OriginState<T> {
    // Tagged with the content it belongs to, so switching to another file
    // (About's language) starts from "loading" instead of the previous result
    const [result, setResult] = useState<{ content: OriginContent<T>; state: OriginState<T> } | null>(null);

    useEffect(() => {
        if (content.current() !== null) return;
        let ignore = false;
        content.load().then((value) => {
            if (!ignore) setResult({ content, state: value ?? "unavailable" });
        });
        return () => { ignore = true; };
    }, [content]);

    const loaded = content.current();
    if (loaded !== null) return loaded;
    return result?.content === content ? result.state : "loading";
}
