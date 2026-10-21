import { expect, test } from "vitest";
import { SHEET_COLORS, duotone } from "./themes";

test("duotone maps white to the background, black to the text, grey between", () => {
    const src = new Uint8ClampedArray([255, 255, 255, 255, 0, 0, 0, 255, 128, 128, 128, 255]);
    const dst = new Uint8ClampedArray(src.length);
    duotone(src, dst, "#f5f0e8", "#2a1f0e");
    expect([...dst.slice(0, 4)]).toEqual([0xf5, 0xf0, 0xe8, 255]);
    expect([...dst.slice(4, 8)]).toEqual([0x2a, 0x1f, 0x0e, 255]);
    expect(dst[8]).toBe(Math.round(0x2a + ((0xf5 - 0x2a) * 128) / 255));
});

test("sepia matches the site's sepia tokens", () => {
    expect(SHEET_COLORS.sepia).toMatchObject({ bg: "#f5f0e8", fg: "#2a1f0e" });
});
