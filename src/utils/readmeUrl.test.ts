import { expect, test } from "vitest";
import { readmeUrlResolver } from "./readmeUrl";

const resolve = readmeUrlResolver("eyildizemre/earshot");

test("a relative image points to the raw file in the repo", () => {
    expect(resolve("docs/dashboard.png", "src"))
        .toBe("https://raw.githubusercontent.com/eyildizemre/earshot/HEAD/docs/dashboard.png");
    expect(resolve("./docs/dashboard.png", "src"))
        .toBe("https://raw.githubusercontent.com/eyildizemre/earshot/HEAD/docs/dashboard.png");
});

test("a relative link points to the file's page on GitHub", () => {
    expect(resolve("docs/calibration.md", "href"))
        .toBe("https://github.com/eyildizemre/earshot/blob/HEAD/docs/calibration.md");
    expect(resolve("LICENSE", "href"))
        .toBe("https://github.com/eyildizemre/earshot/blob/HEAD/LICENSE");
    expect(resolve("docs/calibration.md#setup", "href"))
        .toBe("https://github.com/eyildizemre/earshot/blob/HEAD/docs/calibration.md#setup");
});

test("absolute URLs, site paths and anchors stay as they are", () => {
    for (const url of ["https://example.com/a.png", "mailto:a@b.c", "//cdn.example.com/a.png", "/code", "#why", ""]) {
        expect(resolve(url, "href")).toBe(url);
        expect(resolve(url, "src")).toBe(url);
    }
});
