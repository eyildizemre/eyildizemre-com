import { describe, expect, test } from "vitest";
import { parsePage, spreadOf, step } from "./spread";

describe("spreadOf", () => {
    test("page 1 stands alone on the right", () => {
        expect(spreadOf(1, 10, true)).toEqual({ pages: [1], lone: "right" });
        expect(spreadOf(1, 1, true)).toEqual({ pages: [1], lone: "right" });
    });

    test("even pages sit on the left, odd on the right", () => {
        expect(spreadOf(36, 1500, true)).toEqual({ pages: [36, 37], lone: null });
        expect(spreadOf(37, 1500, true)).toEqual({ pages: [36, 37], lone: null });
    });

    test("a last even page stands alone on the left", () => {
        expect(spreadOf(10, 10, true)).toEqual({ pages: [10], lone: "left" });
    });

    test("an odd page count ends on a full spread", () => {
        expect(spreadOf(53, 53, true)).toEqual({ pages: [52, 53], lone: null });
    });

    test("one page at a time on narrow screens", () => {
        expect(spreadOf(37, 1500, false)).toEqual({ pages: [37], lone: null });
    });
});

describe("step", () => {
    test("moves a spread at a time", () => {
        expect(step(1, 10, true, 1)).toBe(2);
        expect(step(2, 10, true, 1)).toBe(4);
        expect(step(3, 10, true, -1)).toBe(1);
        expect(step(4, 10, true, -1)).toBe(2);
    });

    test("stays put at either end", () => {
        expect(step(1, 10, true, -1)).toBe(1);
        expect(step(10, 10, true, 1)).toBe(10);
        expect(step(52, 53, true, 1)).toBe(52);
        expect(step(3, 3, false, 1)).toBe(3);
    });

    test("moves a page at a time on narrow screens", () => {
        expect(step(5, 10, false, 1)).toBe(6);
        expect(step(5, 10, false, -1)).toBe(4);
    });
});

describe("parsePage", () => {
    test("reads a typed page number", () => {
        expect(parsePage("37", 53)).toBe(37);
        expect(parsePage(" 5 ", 53)).toBe(5);
    });

    test("keeps the number within the work", () => {
        expect(parsePage("999", 53)).toBe(53);
        expect(parsePage("0", 53)).toBe(1);
    });

    test("names no page for anything but digits", () => {
        expect(parsePage("", 53)).toBeNull();
        expect(parsePage("4a", 53)).toBeNull();
        expect(parsePage("-3", 53)).toBeNull();
    });
});
