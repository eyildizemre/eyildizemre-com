// Shared by the Functions that need the site's list of works. Exports no request handler, so it is not a route.

import { CONTENT_ORIGIN } from "../../src/data/origin";
import { parseWorks } from "../../src/data/works";
import type { Work } from "../../src/types";

// The slugs of one type of work in works.json: the allowlist for the pages and the GitHub calls
export async function listedSlugs(type: Work["type"]): Promise<string[]> {
    const list = await fetch(`${CONTENT_ORIGIN}/works.json`);
    if (!list.ok) throw new Error(`works.json: HTTP ${list.status}`);
    const works = parseWorks(await list.json());
    if (!works) throw new Error("works.json is not a list of works");
    return works.filter((work) => work.type === type).map((work) => work.slug);
}
