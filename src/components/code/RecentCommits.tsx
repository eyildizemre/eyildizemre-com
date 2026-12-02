import { useState, useEffect } from "react";
import { usePreferences } from "../../context/PreferencesContext";
import { useUI } from "../../i18n/ui";
import type { Commit } from "../../types";
import Note from "../ui/Note";

// Rows shown while the list loads, as many as the endpoint returns
const PLACEHOLDER_ROWS = 5;

export default function RecentCommits() {
    const [commits, setCommits] = useState<Commit[] | null>(null);
    const [failed, setFailed]   = useState(false);
    const { lang } = usePreferences();
    const ui = useUI();

    useEffect(() => {
        async function fetchData() {
            try {
                const res = await fetch("/api/commits");
                if (!res.ok) throw new Error(`HTTP error. status: ${res.status}`);
                setCommits(await res.json());
            } catch {
                setFailed(true);
            }
        }
        fetchData();
    }, []);

    const locale = lang === "tr" ? "tr-TR" : "en-US";
    const formatDate = (date: string) =>
        new Date(date).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" });

    return (
        <div className="flex flex-col">
            <h2 className="text-f-xs tracking-[0.14em] text-c-muted mb-4">{ui.commits.title}</h2>

            {failed ? <Note>{ui.commits.fallback}</Note> : (
                <ul className="flex-1 border border-c-border rounded-lg px-6 py-2 divide-y divide-c-border">
                    {commits
                        ? commits.map((c) => (
                            <li key={c.url}>
                                <a
                                    href={c.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group flex flex-col sm:flex-row sm:items-baseline sm:justify-between sm:gap-6 py-2"
                                >
                                    {/* One line from sm up, so the list stays about as tall as the heatmap */}
                                    <p
                                        title={c.subject}
                                        className="min-w-0 sm:truncate text-f-sm leading-relaxed text-c-text group-hover:text-c-neon transition-colors duration-[220ms]"
                                    >
                                        {c.subject}
                                    </p>
                                    <p className="shrink-0 text-f-2xs tracking-[0.04em] text-c-muted mt-1 sm:mt-0">
                                        {c.repo} · {formatDate(c.date)}
                                    </p>
                                </a>
                            </li>
                        ))
                        // Blank rows hold the list's height, so the page doesn't move when it arrives
                        : Array.from({ length: PLACEHOLDER_ROWS }).map((_, i) => (
                            <li key={i} className="py-2">
                                <p className="text-f-sm leading-relaxed">{"\u00a0"}</p>
                                <p className="text-f-2xs mt-1 sm:hidden">{"\u00a0"}</p>
                            </li>
                        ))
                    }
                </ul>
            )}
        </div>
    );
}
