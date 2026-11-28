import { expect, test } from "vitest";
import { matchPage } from "./pages";

test("the fixed pages match, with or without a trailing slash or capitals", () => {
    for (const path of ["/", "/works", "/code", "/about", "/code/", "/about//", "/About"]) {
        expect(matchPage(path)).toEqual({ kind: "static" });
    }
});

test("a detail page carries its type and decoded slug", () => {
    expect(matchPage("/code/migr")).toEqual({ kind: "detail", type: "github", slug: "migr" });
    expect(matchPage("/works/kim-lik/")).toEqual({ kind: "detail", type: "creative", slug: "kim-lik" });
    expect(matchPage("/works/%C3%B6yk%C3%BC")).toEqual({ kind: "detail", type: "creative", slug: "öykü" });
    expect(matchPage("/CODE/MIGR")).toEqual({ kind: "detail", type: "github", slug: "MIGR" });
});

test("anything else names no page", () => {
    for (const path of ["/asdf", "/code/migr/extra", "/api/repos", "/assets/index.js", "/works/%E0%A4%A"]) {
        expect(matchPage(path)).toBeNull();
    }
});
