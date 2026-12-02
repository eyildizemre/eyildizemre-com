import { useState, useEffect, useMemo } from "react";
import { useWorks } from "../hooks/useContent";
import { pageTitle, useTitle } from "../hooks/useTitle";
import { useUI } from "../i18n/ui";
import { CodeCard, type CodeCardProps } from "../components/code/CodeCard";
import CommitHeatmap from "../components/code/CommitHeatmap";
import RecentCommits from "../components/code/RecentCommits";
import MessagePage from "../components/ui/MessagePage";
import Note from "../components/ui/Note";
import type { Repo, Work } from "../types";

const staticRepos = (works: Work[]): CodeCardProps[] => works.filter((w) => w.type === "github").map((w) => ({
    slug: w.slug,
    description: w.description.en, // stands in for GitHub's About text, which is English-only
    htmlUrl: w.links.github,
}));

export default function Code() {
    const ui = useUI();
    useTitle(pageTitle(ui.titles.code));
    const works = useWorks();
    const [liveRepos, setLiveRepos] = useState<Repo[] | null>(null);
    const [liveFailed, setLiveFailed] = useState(false);
    const [activeLang, setActiveLang] = useState<string | null>(null);

    useEffect(() => {
        async function fetchData() {
            try {
                const res = await fetch("/api/repos");
                if (!res.ok) throw new Error(`HTTP error. status: ${res.status}`);
                const data: Repo[] = await res.json();
                setLiveRepos(data);
            } catch {
                setLiveFailed(true);
            }
        }
        fetchData();
    }, []);

    // GitHub's data, or if that fails, the cards works.json can give
    const repos = useMemo(
        () => liveRepos ?? (Array.isArray(works) ? staticRepos(works) : []),
        [liveRepos, works]
    );
    const isFallback = liveFailed && Array.isArray(works);
    const isUnavailable = liveFailed && works === "unavailable";

    // unique languages in the repo set (memoized — recompute only when repos change)
    const languages = useMemo(
        () => [...new Set(repos.map((r) => r.language).filter((l): l is string => Boolean(l)))],
        [repos]
    );

    // repos filtered by the active language (memoized derived list)
    const filteredRepos = useMemo(
        () => (activeLang ? repos.filter((r) => r.language === activeLang) : repos),
        [repos, activeLang]
    );

    const chip = (active: boolean) =>
        `text-f-xs tracking-[0.08em] px-3 py-1 rounded-full border transition-colors duration-[200ms] ${
            active
                ? "text-c-neon border-c-neon"
                : "text-c-muted border-c-border hover:text-c-neon hover:border-c-neon"
        }`;

    // Neither GitHub's data nor the list: nothing to show, as on Works
    if (isUnavailable) return <MessagePage message={ui.content.unavailable} />;
    // Nothing until the cards can be drawn: drawn before them, the heatmap row
    // sat at the top and was pushed down when they arrived. A screen tall
    // meanwhile, so the footer isn't in view to be pushed down either.
    if (!liveRepos && !isFallback) return <section className="min-h-screen" />;

    return (
        <section className="px-8 sm:px-16 pt-16 pb-20">
            <h1 className="sr-only">{ui.titles.code}</h1>
            {isFallback && <Note className="mb-6">{ui.code.fallback}</Note>}

            {languages.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-6">
                    {languages.map((lang) => (
                        <button
                            key={lang}
                            onClick={() => setActiveLang(activeLang === lang ? null : lang)}
                            className={chip(activeLang === lang)}
                        >
                            {lang}
                        </button>
                    ))}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredRepos.map((repo) => (
                    <CodeCard key={repo.slug} {...repo} />
                ))}
            </div>

            {/* Same gap as the cards, so the two columns line up with them */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-16">
                <CommitHeatmap />
                <RecentCommits />
            </div>
        </section>
    );
}
