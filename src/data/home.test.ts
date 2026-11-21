import { expect, test } from "vitest";
import { parseHome } from "./home";

test("a tagline is accepted", () => {
    expect(parseHome({ tagline: "CS STUDENT · BUILDER" })).toEqual({ tagline: "CS STUDENT · BUILDER" });
});

test("anything without a tagline is rejected", () => {
    expect(parseHome({ tagline: 1 })).toBeNull();
    expect(parseHome(["CS STUDENT"])).toBeNull();
    expect(parseHome(null)).toBeNull();
});
