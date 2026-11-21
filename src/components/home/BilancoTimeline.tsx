import { useState, useRef, useLayoutEffect } from "react";
import { useBilanco } from "../../hooks/useContent";
import { embedUrl } from "../../data/playlists";
import { useUI } from "../../i18n/ui";
import type { YearPlaylist } from "../../types";
import Note from "../ui/Note";

export function BilancoTimeline() {
    const ui = useUI();
    const bilanco = useBilanco();

    if (bilanco === "loading") return null;
    if (bilanco === "unavailable") return <Note>{ui.content.unavailable}</Note>;
    return <Timeline bilanco={bilanco} />;
}

// Mounted once the years are known, so it can start at the latest one
function Timeline({ bilanco }: { bilanco: YearPlaylist[] }) {
    const latestYear = Math.max(...bilanco.map((item) => item.year));
    const [selectedYear, setSelectedYear] = useState(latestYear);
    const stripRef = useRef<HTMLDivElement>(null);

    // scroll the year strip to the most recent year on mount (like the commit heatmap)
    useLayoutEffect(() => {
        if (stripRef.current) {
            stripRef.current.scrollLeft = stripRef.current.scrollWidth;
        }
    }, []);

    const selected = bilanco.find((item) => item.year === selectedYear);

    return (
        <div>
            {/* year strip — horizontal, scrolls to the latest year */}
            <div ref={stripRef} className="flex gap-6 overflow-x-auto mb-6">
                {bilanco.map((item) => (
                    <button
                        key={item.year}
                        onClick={() => setSelectedYear(item.year)}
                        className={`shrink-0 text-f-sm tracking-[0.06em] pb-2 border-b-2 transition-colors duration-[200ms] ${
                            selectedYear === item.year
                                ? "text-c-neon border-c-neon"
                                : "text-c-muted border-transparent hover:text-c-text"
                        }`}
                    >
                        {item.year}
                    </button>
                ))}
            </div>

            {/* selected year — description + playlist (one iframe at a time) */}
            {selected && (
                <div className="space-y-4">
                    <p className="text-f-sm leading-relaxed text-c-muted font-serif italic">
                        {selected.description}
                    </p>
                    <iframe
                        key={selected.year}
                        src={embedUrl(selected)}
                        height="152"
                        title={`Bilanço ${selected.year}`}
                        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                        loading="lazy"
                        className="w-11/12 rounded border-0 opacity-80"
                    />
                </div>
            )}
        </div>
    );
}
