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
