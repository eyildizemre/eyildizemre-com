// Cloudflare Pages Function → endpoint: /api/commits
// The latest commits across the repos on the Code page, newest first

import type { Commit } from "../../src/types";
import { cached } from "../lib/cache";
import { githubHeaders, OWNER, type GitHubEnv } from "../lib/github";
import { listedSlugs } from "../lib/works";

// Only the fields this function reads from GitHub's commit list
interface GitHubCommit {
    html_url: string;
    parents: unknown[];
    commit: {
        message: string;
        author: { date: string };
    };
}

const COUNT = 50;
// The most one request returns: more than COUNT, so the merge commits filtered out can't leave a repo short
const PER_REPO = 100;

async function fetchCommits(token: string): Promise<Response> {
    // As in /api/repos, one failed repo fails the whole response,
    // so the list never leaves out a repo without saying so
    let commits: Commit[];
    try {
        const slugs = await listedSlugs("github");

        const perRepo = await Promise.all(
            slugs.map(async (slug): Promise<Commit[]> => {
                const res = await fetch(`https://api.github.com/repos/${OWNER}/${slug}/commits?per_page=${PER_REPO}`, {
                    headers: githubHeaders(token),
                });
                if (!res.ok) throw new Error(`GitHub responded ${res.status} for ${slug}`);

                const json = await res.json<GitHubCommit[]>();

                return json
                    .filter((c) => c.parents.length < 2) // a merge commit says nothing about the work
                    .map((c) => ({
                        repo: slug,
                        subject: c.commit.message.split("\n")[0],
                        // The author date is when the work was done; the committer date moves with every rebase
                        date: c.commit.author.date,
                        url: c.html_url,
                    }));
            })
        );

        commits = perRepo
            .flat()
            .sort((a, b) => b.date.localeCompare(a.date)) // ISO 8601 in UTC sorts as text
            .slice(0, COUNT);
    } catch {
        return new Response(JSON.stringify({ error: "Commit data unavailable" }), {
            status: 502,
            headers: { "Content-Type": "application/json" },
        });
    }

    return new Response(JSON.stringify(commits), {
        headers: {
            "Content-Type": "application/json",
            "Cache-Control": "public, max-age=3600",
        },
    });
}

export const onRequestGet: PagesFunction<GitHubEnv> = (context) =>
    cached(context, () => fetchCommits(context.env.GITHUB_TOKEN));
