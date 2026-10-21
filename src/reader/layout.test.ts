import { expect, test } from "vitest";
import { fitPage, isDoubleTap, isTap, isTwoUp, swipeDir, zoneAt } from "./layout";

const page = { width: 354, height: 581 };

test("the sheet fills the height on a wide screen", () => {
    const { width, height } = fitPage(1600, 900, page, false);
    expect(height).toBe(900);
    expect(width).toBe(Math.floor(900 * 354 / 581));
});

test("a portrait phone fits the sheet to the width", () => {
    expect(fitPage(326, 700, page, false).width).toBe(326);
});

test("two pages only on wide landscape screens", () => {
    expect(isTwoUp(1857, 1040)).toBe(true);
    expect(isTwoUp(1024, 768)).toBe(true);
    expect(isTwoUp(1000, 700)).toBe(false);
    expect(isTwoUp(1024, 1366)).toBe(false);
    expect(isTwoUp(844, 390)).toBe(false);
});

test("two pages share the width", () => {
    const { width, height } = fitPage(1100, 1000, page, true);
    expect(2 * width).toBeLessThanOrEqual(1100);
    expect(height).toBeLessThan(1000);
});

test("the outer quarters turn, the middle half does not", () => {
    expect(zoneAt(10, 400)).toBe(-1);
    expect(zoneAt(99, 400)).toBe(-1);
    expect(zoneAt(100, 400)).toBe(0);
    expect(zoneAt(300, 400)).toBe(0);
    expect(zoneAt(301, 400)).toBe(1);
});

test("a sideways swipe turns one way, anything else not at all", () => {
    expect(swipeDir(-80, 10)).toBe(1);
    expect(swipeDir(80, -10)).toBe(-1);
    expect(swipeDir(-30, 0)).toBe(0);
    expect(swipeDir(-60, 70)).toBe(0);
});

test("a touch that barely moves is a tap", () => {
    expect(isTap(3, -4)).toBe(true);
    expect(isTap(12, 0)).toBe(false);
});

test("two quick taps in one spot make a double tap", () => {
    const first = { x: 100, y: 200, time: 1000 };
    expect(isDoubleTap(first, { x: 110, y: 205, time: 1250 })).toBe(true);
    expect(isDoubleTap(first, { x: 110, y: 205, time: 1400 })).toBe(false);
    expect(isDoubleTap(first, { x: 200, y: 200, time: 1100 })).toBe(false);
    expect(isDoubleTap(null, first)).toBe(false);
});
