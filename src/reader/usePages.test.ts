import { expect, test } from "vitest";
import { holdRange } from "./usePages";

test("keeps the visible pages and two on each side", () => {
    expect(holdRange(37, 37, 1500)).toEqual([35, 36, 37, 38, 39]);
    expect(holdRange(36, 37, 1500)).toEqual([34, 35, 36, 37, 38, 39]);
});

test("stops at the ends of the work", () => {
    expect(holdRange(1, 1, 3)).toEqual([1, 2, 3]);
    expect(holdRange(52, 53, 53)).toEqual([50, 51, 52, 53]);
});
