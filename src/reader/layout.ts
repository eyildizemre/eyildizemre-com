// Two pages side by side only on wide landscape screens; phones in landscape stay at one
export function isTwoUp(boxW: number, boxH: number): boolean {
    return boxW >= 1024 && boxW > boxH;
}

// Size of one page: as large as fits the box, half its width when two pages
// share it. The work's own ratio is kept.
export function fitPage(boxW: number, boxH: number, pageSize: { width: number; height: number }, twoUp: boolean) {
    const ratio = pageSize.width / pageSize.height;
    const height = Math.min(boxH, (twoUp ? boxW / 2 : boxW) / ratio);
    return { width: Math.floor(height * ratio), height: Math.floor(height) };
}

// -1 back, 1 forward, 0 neither
export type Zone = -1 | 0 | 1;

// Which turn zone `x` falls in across a sheet `width` wide: the outer quarters turn, the middle half does not
export function zoneAt(x: number, width: number): Zone {
    if (x < width / 4) return -1;
    if (x > (width * 3) / 4) return 1;
    return 0;
}

// Shortest sideways travel, in CSS pixels, that counts as a swipe
const SWIPE_MIN = 50;

// Which way a finger's move by (dx, dy) turns: only a mostly sideways move of
// at least SWIPE_MIN does, and moving left goes forward, as with paper
export function swipeDir(dx: number, dy: number): Zone {
    if (Math.abs(dx) < SWIPE_MIN || Math.abs(dx) <= Math.abs(dy)) return 0;
    return dx < 0 ? 1 : -1;
}

// A touch that moves less than this, in CSS pixels, is a tap
const TAP_SLOP = 10;
// Longest pause, in ms, and farthest distance, in CSS pixels, between the two taps of a double tap
const DOUBLE_TAP_MS = 300;
const DOUBLE_TAP_PX = 40;

export interface Tap {
    x: number;
    y: number;
    time: number;
}

export function isTap(dx: number, dy: number): boolean {
    return Math.hypot(dx, dy) < TAP_SLOP;
}

export function isDoubleTap(first: Tap | null, second: Tap): boolean {
    return first !== null
        && second.time - first.time <= DOUBLE_TAP_MS
        && Math.hypot(second.x - first.x, second.y - first.y) <= DOUBLE_TAP_PX;
}
