import { useState, useEffect, useRef, useLayoutEffect } from "react";
import { usePreferences } from "../../context/PreferencesContext";
import { useUI } from "../../i18n/ui";
import type { Contributions } from "../../types";
import Note from "../ui/Note";

// Each theme sets its own opacity ramp in index.css (--heat-0…3)
const SHADES = [
    "opacity-[var(--heat-0)]",
    "opacity-[var(--heat-1)]",
    "opacity-[var(--heat-2)]",
    "opacity-[var(--heat-3)]",
    "opacity-100",
];

// Weeks shown while the data loads, the length of a full year
const PLACEHOLDER_WEEKS = 53;

export default function CommitHeatmap() {
    const [weeks, setWeeks]     = useState<Contributions["weeks"]>([]);
    const [total, setTotal]     = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError]     = useState<string | null>(null);
    const scrollRef = useRef<HTMLDivElement>(null);
    const { lang } = usePreferences();
    const ui = useUI();

    useEffect(() => {
        async function fetchData() {
            try {
                const res = await fetch("/api/contributions");
                if (!res.ok) throw new Error(`HTTP error. status: ${res.status}`);
                const { total, weeks }: Contributions = await res.json();
                setWeeks(weeks);
                setTotal(total);
                setLoading(false);
            } catch (err) {
                setError(err instanceof Error ? err.message : String(err));
            }
        }
        fetchData();
    }, []);

    useLayoutEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollLeft = scrollRef.current.scrollWidth; // scroll to end on load to show most recent activity
        }
    }, [weeks]); // scroll to end when weeks data changes

    const title = <h2 className="text-f-xs tracking-[0.14em] text-c-muted">{ui.heatmap.title}</h2>;

    if (error) {
        return (
            <div>
                <div className="mb-4">{title}</div>
                <Note>{ui.heatmap.fallback}</Note>
            </div>
        );
    }

    const locale = lang === "tr" ? "tr-TR" : "en-US";
    const dateOptions: Intl.DateTimeFormatOptions = { day: "numeric", month: "long" };

    function tooltip(count: number, date: string) {
        const formatted = new Date(date).toLocaleDateString(locale, dateOptions);
        return count === 0
            ? ui.heatmap.tooltipNone(formatted)
            : ui.heatmap.tooltipSome(formatted, count);
    }

    // Shades are relative to the busiest day of the year, not fixed counts
    const maxCount = Math.max(0, ...weeks.flatMap((week) => week.contributionDays.map((day) => day.contributionCount)));

    function dotOpacity(count: number) {
        if (count === 0) return SHADES[0];
        const ratio = count / maxCount;
        if (ratio <= 0.25) return SHADES[1];
        if (ratio <= 0.5)  return SHADES[2];
        if (ratio <= 0.75) return SHADES[3];
        return SHADES[4];
    }

    function monthLabel(wi: number) {
        // A label in the last column has no room and overflows the grid,
        // which adds a horizontal scrollbar even on wide screens.
        if (wi === 0 || wi === weeks.length - 1) return "";
        const firstDay = weeks[wi]?.contributionDays[0];
        if (!firstDay) return "";
        const curr = new Date(firstDay.date).getMonth();
        const prevFirstDay = weeks[wi - 1]?.contributionDays[0];
        if (!prevFirstDay || new Date(prevFirstDay.date).getMonth() !== curr) {
            return new Date(firstDay.date).toLocaleDateString(locale, { month: "short" });
        }
        return "";
    }

    // Grid lines: column 1 holds the day names, then one column per week;
    // row 1 holds the month names, then one row per weekday, Sunday first.
    // A day is placed by its weekday, so a partial first or last week still lines up.
    const columns = loading ? PLACEHOLDER_WEEKS : weeks.length;
    const weekday = (date: string) => new Date(date).getUTCDay(); // "YYYY-MM-DD" parses as UTC

    return (
        <div className="flex flex-col">
            <div className="flex items-baseline justify-between gap-4 mb-4">
                {title}
                <p className="text-f-xs tracking-[0.02em] text-c-muted">
                    {loading ? "\u00a0" : ui.heatmap.total(total)}
                </p>
            </div>

            {/* Stretches to the height of the column beside it, the grid centered in any extra height */}
            <div className="flex-1 flex flex-col justify-center border border-c-border rounded-lg p-6">
                {/* The weeks share the width; below 10px a cell stops shrinking and the grid scrolls.
                    The min width is that smallest grid, spelled out: a sticky label can't leave its grid,
                    so a grid only as wide as the box would carry the labels off after one screen.
                    3rem is room for the day names. `isolate` keeps the labels' z-index inside this box,
                    so they stay above the cells but below the sidebar's overlay. */}
                <div ref={scrollRef} className="overflow-x-auto isolate">
                    <div
                        className="grid [--gap:3px] lg:[--gap:4px] gap-[var(--gap)]"
                        style={{
                            gridTemplateColumns: `auto repeat(${columns}, minmax(10px, 1fr))`,
                            minWidth: `calc(3rem + ${columns} * (10px + var(--gap)))`,
                        }}
                    >
                        {ui.heatmap.days.map((label, i) => (
                            <span
                                key={i}
                                style={{ gridColumn: 1, gridRow: i + 2 }}
                                // Fills its row, label or not, and the shadow covers the gap after it,
                                // so no cell shows past the labels while the grid scrolls
                                className="sticky left-0 z-10 flex items-center bg-c-bg shadow-[4px_0_0_var(--color-bg)] pr-2 text-f-2xs leading-none text-c-muted"
                            >
                                {label}
                            </span>
                        ))}

                        {loading
                            ? [
                                // Holds the month row's height, so the grid doesn't move when the names arrive
                                <span key="month" style={{ gridColumn: 2, gridRow: 1 }} className="pb-1 text-f-2xs leading-none">{"\u00a0"}</span>,
                                ...Array.from({ length: PLACEHOLDER_WEEKS * 7 }).map((_, i) => (
                                    <div
                                        key={i}
                                        style={{ gridColumn: Math.floor(i / 7) + 2, gridRow: (i % 7) + 2 }}
                                        className="aspect-square rounded-sm bg-c-border opacity-20"
                                    />
                                )),
                            ]
                            : weeks.map((week, wi) => [
                                <span
                                    key={`month-${wi}`}
                                    style={{ gridColumn: wi + 2, gridRow: 1 }}
                                    // No width of its own, so a name can't widen its week's column
                                    className="w-0 pb-1 text-f-2xs leading-none whitespace-nowrap text-c-muted"
                                >
                                    {monthLabel(wi)}
                                </span>,
                                ...week.contributionDays.map((day) => (
                                    <div
                                        key={day.date}
                                        title={tooltip(day.contributionCount, day.date)}
                                        style={{ gridColumn: wi + 2, gridRow: weekday(day.date) + 2 }}
                                        className={`aspect-square rounded-sm bg-c-neon cursor-default transition-shadow duration-[150ms] hover:ring-1 hover:ring-white/60 ${dotOpacity(day.contributionCount)}`}
                                    />
                                )),
                            ])
                        }
                    </div>
                </div>

                <div className="flex items-center justify-end gap-[6px] mt-4">
                    <span className="text-f-2xs text-c-muted">{ui.heatmap.less}</span>
                    {SHADES.map((shade) => (
                        <div key={shade} className={`w-2.5 h-2.5 lg:w-3 lg:h-3 rounded-sm bg-c-neon ${shade}`} />
                    ))}
                    <span className="text-f-2xs text-c-muted">{ui.heatmap.more}</span>
                </div>
            </div>
        </div>
    );
}
