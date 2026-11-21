import { expect, test } from "vitest";
import { parseSidebar } from "./sidebar";

const item = {
    key: "edebiyat",
    tr: "EDEBİYAT",
    en: "LITERATURE",
    children: [{ tr: "şiir", en: "poetry" }],
};

test("a list of menu items is accepted", () => {
    const blog = { key: "blog", tr: "BLOG", en: "BLOG", children: [] };
    expect(parseSidebar([item, blog])).toEqual([item, blog]);
    expect(parseSidebar([])).toEqual([]);
});

test("one malformed item rejects the whole list", () => {
    expect(parseSidebar([item, { ...item, en: undefined }])).toBeNull();
    expect(parseSidebar([{ ...item, children: [{ tr: "şiir" }] }])).toBeNull();
    expect(parseSidebar([{ ...item, children: undefined }])).toBeNull();
});

test("anything but a list is rejected", () => {
    expect(parseSidebar({ items: [item] })).toBeNull();
    expect(parseSidebar(null)).toBeNull();
});
