import { useEffect, useState } from "react";
import type { Work } from "../types";
import { CONTENT_ORIGIN, parseWorks } from "../data/works";

// In development Vite forwards /origin to the local copy (npm run origin)
const WORKS_URL = `${import.meta.env.DEV ? "/origin" : CONTENT_ORIGIN}/works.json`;

// The last good list this browser received, for when the origin can't be reached
const KEY = "content:works";

export type WorksState = Work[] | "loading" | "unavailable";

function save(works: Work[]) {
    try {
        localStorage.setItem(KEY, JSON.stringify(works));
    } catch (err) {
        console.warn("works: couldn't keep a copy", err);
    }
}

function lastCopy(): Work[] | null {
    try {
        const stored = localStorage.getItem(KEY);
        return stored === null ? null : parseWorks(JSON.parse(stored));
    } catch {
        return null;
    }
}

// The origin's list, else the last good copy, else null
export async function fetchWorks(): Promise<Work[] | null> {
    try {
        const res = await fetch(WORKS_URL);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const works = parseWorks(await res.json());
        if (!works) throw new Error("not a list of works");
        save(works);
        return works;
    } catch (err) {
        console.warn("works: origin unavailable, using the last copy", err);
        return lastCopy();
    }
}

// One request per page load, shared by every page. A failure is retried when
// the next page asks.
let loaded: Work[] | null = null;
let pending: Promise<Work[] | null> | null = null;

function loadWorks(): Promise<Work[] | null> {
    pending ??= fetchWorks().then((works) => {
        if (works) loaded = works;
        else pending = null;
        return works;
    });
    return pending;
}

export function useWorks(): WorksState {
    const [state, setState] = useState<WorksState>(() => loaded ?? "loading");

    useEffect(() => {
        if (loaded) return;
        let ignore = false;
        loadWorks().then((works) => {
            if (!ignore) setState(works ?? "unavailable");
        });
        return () => { ignore = true; };
    }, []);

    return state;
}
