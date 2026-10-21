import type { Theme } from "../context/PreferencesContext";

// The sheet follows the site theme. Works are monochrome, so a page is themed by
// a duotone map: white becomes the paper, black the ink, and the greys of
// antialiasing fall in between.

interface SheetColors {
    // paper
    bg: string;
    // ink
    fg: string;
    // the frame's edge and the spine
    edge: string;
}

export const SHEET_COLORS: Record<Theme, SheetColors> = {
    // the site's sepia background, text and border
    sepia: { bg: "#f5f0e8", fg: "#2a1f0e", edge: "#c8b89a" },
    // the site's dark background; softer text than the site's, for long
    // reading; an edge lighter than the site's border, which the dark ground swallows
    dark: { bg: "#0d0d0f", fg: "#c8c4bb", edge: "#34343c" },
};

function rgb(hex: string): [number, number, number] {
    const n = parseInt(hex.slice(1), 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
}

// Writes the duotone of `src` into `dst` (both RGBA, same length)
export function duotone(src: Uint8ClampedArray, dst: Uint8ClampedArray, bg: string, fg: string): void {
    const from = rgb(fg);
    const to = rgb(bg);
    // one entry per grey level, so the loop below only looks colours up
    const lut = [0, 1, 2].map((c) => Uint8ClampedArray.from({ length: 256 }, (_, t) => from[c] + ((to[c] - from[c]) * t) / 255));
    for (let i = 0; i < src.length; i += 4) {
        const grey = Math.round(0.299 * src[i] + 0.587 * src[i + 1] + 0.114 * src[i + 2]);
        dst[i] = lut[0][grey];
        dst[i + 1] = lut[1][grey];
        dst[i + 2] = lut[2][grey];
        dst[i + 3] = 255;
    }
}
