import { useState, useEffect } from "react";
import { usePreferences } from "../../context/PreferencesContext";
import { useUI } from "../../i18n/ui";
import type { Commit } from "../../types";
import Note from "../ui/Note";

// The box's height in rows of the list. A row is py-2 and the subject's line; below sm also mt-1
// and the repo's line. Five and a half rows, so the cut row says the list goes on. From lg the box
// stretches to the heatmap beside it, which sets the height; four rows are only a floor for when
// the heatmap couldn't load.
const BOX_HEIGHT =
    "min-h-[calc(5.5*(1.25rem+var(--f-sm)*1.625+var(--f-2xs)*1.5)+1rem)] " +
    "sm:min-h-[calc(5.5*(1rem+var(--f-sm)*1.625)+1rem)] " +
    "lg:min-h-[calc(4*(1rem+var(--f-sm)*1.625)+1rem)]";

const SCROLLBAR =
    "[scrollbar-color:transparent_transparent] " +
    "hover:[scrollbar-color:var(--color-text-muted)_transparent] " +
    "focus-within:[scrollbar-color:var(--color-text-muted)_transparent]";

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
                // Size containment keeps the list from setting the box's height, so it scrolls inside.
                // The scrollbar keeps its space but shows only on hover or keyboard focus.
                <ul className={`flex-1 [contain:size] overflow-y-auto ${BOX_HEIGHT} ${SCROLLBAR} border border-c-border rounded-lg px-6 py-2 divide-y divide-c-border`}>
                    {commits?.map((c) => (
                        <li key={c.url}>
                            <a
                                href={c.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group flex flex-col sm:flex-row sm:items-baseline sm:justify-between sm:gap-6 py-2"
                            >
                                {/* One line from sm up, so more commits fit in the box */}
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
                    ))}
                </ul>
            )}
        </div>
    );
}
