import { useEffect, useRef, useState } from "react";
import type { WorkManifest } from "../types";
import { fetchPage } from "./api";

// The pages the client keeps: the visible ones, `first` to `last`, and two on each side
export function holdRange(first: number, last: number, count: number): number[] {
    const from = Math.max(1, first - 2);
    const to = Math.min(count, last + 2);
    return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}

// Holds the data of the pages around the visible ones and fetches what is
// missing. Pages no longer wanted are dropped as the next one arrives, so the
// client never keeps more than the pages around the reader's position.
export function usePages(manifest: WorkManifest, first: number, last: number, onError: () => void): ReadonlyMap<number, Uint8Array> {
    const [held, setHeld] = useState<ReadonlyMap<number, Uint8Array>>(() => new Map());
    const wantedRef = useRef<number[]>([]);
    const inFlight = useRef(new Set<number>());

    useEffect(() => {
        const want = holdRange(first, last, manifest.pageCount);
        wantedRef.current = want;
        for (const page of want) {
            if (held.has(page) || inFlight.current.has(page)) continue;
            inFlight.current.add(page);
            fetchPage(manifest.slug, manifest.pages[page - 1])
                .then((data) => setHeld((prev) => {
                    const next = new Map([...prev].filter(([p]) => wantedRef.current.includes(p)));
                    if (wantedRef.current.includes(page)) next.set(page, data);
                    return next;
                }))
                .catch((err: unknown) => {
                    console.error(err);
                    onError();
                })
                .finally(() => inFlight.current.delete(page));
        }
    }, [first, last, held, manifest, onError]);

    return held;
}
