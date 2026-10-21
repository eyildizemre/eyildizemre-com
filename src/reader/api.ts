import type { WorkManifest } from "../types";

// null when there is no such work, so the page can show its 404
export async function fetchManifest(slug: string): Promise<WorkManifest | null> {
    const res = await fetch(`/api/works/${encodeURIComponent(slug)}/manifest`);
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`manifest: HTTP ${res.status}`);
    return res.json();
}

export async function fetchPage(slug: string, file: string): Promise<Uint8Array> {
    const res = await fetch(`/api/works/${encodeURIComponent(slug)}/pages/${encodeURIComponent(file)}`);
    if (!res.ok) throw new Error(`page ${file}: HTTP ${res.status}`);
    return new Uint8Array(await res.arrayBuffer());
}
