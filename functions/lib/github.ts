// Shared by the GitHub Functions. Exports no request handler, so it is not a route.

import { CONTENT_ORIGIN } from "../../src/data/origin";
import { parseWorks } from "../../src/data/works";

export interface GitHubEnv {
    GITHUB_TOKEN: string;
}

export const OWNER = "eyildizemre";

export const githubHeaders = (token: string) => ({
    "Authorization": `Bearer ${token}`,
    "User-Agent": "eyildizemre-com",
    "Accept": "application/vnd.github+json",
});

// Allowlist: only the GitHub projects listed in the site's works.json
export async function githubSlugs(): Promise<string[]> {
    const list = await fetch(`${CONTENT_ORIGIN}/works.json`);
    if (!list.ok) throw new Error(`works.json: HTTP ${list.status}`);
    const works = parseWorks(await list.json());
    if (!works) throw new Error("works.json is not a list of works");
    return works.filter((work) => work.type === "github").map((work) => work.slug);
}
