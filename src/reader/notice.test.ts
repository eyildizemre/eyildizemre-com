import { expect, test } from "vitest";
import { noticeDue } from "./notice";

const DAY = 24 * 60 * 60 * 1000;

test("the notice shows on a first visit", () => {
    expect(noticeDue(null, Date.now())).toBe(true);
});

test("it comes back after about a month", () => {
    const shown = 1_000 * DAY;
    expect(noticeDue(String(shown), shown + 10 * DAY)).toBe(false);
    expect(noticeDue(String(shown), shown + 31 * DAY)).toBe(true);
});

test("once acknowledged it never shows again", () => {
    expect(noticeDue("ok", Date.now())).toBe(false);
});

test("an unreadable stored value shows it", () => {
    expect(noticeDue("garbage", Date.now())).toBe(true);
});
