import { expect, test } from "vitest";
import { parseWorks } from "./works";

const work = {
    slug: "migr",
    title: "migr",
    description: { en: "Moves a Linux setup.", tr: "Bir Linux kurulumunu taşır." },
    type: "github",
    status: "completed",
    current: true,
    tags: ["C"],
    year: 2026,
    links: { github: "https://github.com/eyildizemre/migr" },
};

test("a list of works is accepted", () => {
    expect(parseWorks([work])).toEqual([work]);
    expect(parseWorks([])).toEqual([]);
});

test("every status is accepted", () => {
    for (const status of ["active", "passively-maintained", "completed", "planned"]) {
        expect(parseWorks([{ ...work, status }])).not.toBeNull();
    }
});

test("one malformed entry rejects the whole list", () => {
    expect(parseWorks([work, { ...work, description: undefined }])).toBeNull();
    expect(parseWorks([{ ...work, type: "poem" }])).toBeNull();
    expect(parseWorks([{ ...work, status: "done" }])).toBeNull();
});

test("anything but a list is rejected", () => {
    expect(parseWorks({ works: [work] })).toBeNull();
    expect(parseWorks(null)).toBeNull();
});
