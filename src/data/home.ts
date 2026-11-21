import type { HomeContent } from "../types";

export function parseHome(data: unknown): HomeContent | null {
    if (typeof data !== "object" || data === null) return null;
    const h = data as Record<string, unknown>;
    return typeof h.tagline === "string" ? { tagline: h.tagline } : null;
}
