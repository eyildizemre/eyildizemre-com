import { useRef, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { useWorks } from "../hooks/useContent";
import { usePeekHeight } from "../hooks/usePeekHeight";
import { HOVER_SCROLLBAR } from "../components/ui/scrollbar";
import { pageTitle, useTitle } from "../hooks/useTitle";
import { useUI } from "../i18n/ui";
import { usePreferences } from "../context/PreferencesContext";
import { BilancoTimeline } from "../components/home/BilancoTimeline";
import SuSiralar from "../components/home/SuSiralar";
import Collapsible from "../components/home/Collapsible";
import Note from "../components/ui/Note";

export default function Home() {
    const ui = useUI();
    useTitle(pageTitle(ui.titles.home));
    const { lang } = usePreferences();
    const works = useWorks();
    const current = Array.isArray(works) ? works.filter(w => w.current) : [];
    const listRef = useRef<HTMLDivElement>(null);
    const peekHeight = usePeekHeight(listRef, 2, current.length);

    // şu sıralar · Bilanço · Current Projects
    return (
        <section className="px-8 sm:px-16 py-10 border-t border-c-border">
            <h1 className="sr-only">Emre Yıldız</h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8 items-start">

                {/* "şu sıralar" — collapsible on mobile (default closed) */}
                <Collapsible title="şu sıralar...">
                    <SuSiralar />
                </Collapsible>

                {/* Bilanço — collapsible on mobile (default closed) */}
                <Collapsible title="BİLANÇO">
                    <BilancoTimeline />
                </Collapsible>

                {/* Current Projects */}
                <div>
                    <h2 className="text-f-xs tracking-[0.14em] text-c-muted mb-6 uppercase">{ui.home.currentProjects}</h2>
                    {works === "unavailable" ? <Note>{ui.content.unavailable}</Note> : (
                        // From md, where the columns stand side by side, two projects show whole and
                        // the rest scroll, so the row keeps its height however many are current
                        <div
                            ref={listRef}
                            style={{ "--peek": peekHeight ? `${peekHeight}px` : undefined } as CSSProperties}
                            className={`relative divide-y divide-c-border border-t border-c-border md:max-h-[var(--peek)] md:overflow-y-auto ${HOVER_SCROLLBAR}`}
                        >
                            {current.map((work) => (
                                <div key={work.slug} className="group flex items-start justify-between gap-4 py-4">
                                    <Link
                                        to={work.type === "github" ? `/code/${work.slug}` : `/works/${work.slug}`}
                                        className="min-w-0"
                                    >
                                        <h3 className="text-f-base tracking-[0.04em] text-c-text group-hover:text-c-neon transition-colors duration-[220ms]">{work.title}</h3>
                                        <p className="text-f-xs tracking-[0.02em] text-c-muted mt-1 leading-relaxed">{work.description[lang]}</p>
                                        <p className="text-f-2xs tracking-[0.06em] text-c-muted mt-2">
                                            {work.tags.join(" · ")}
                                        </p>
                                    </Link>
                                    <a
                                        href={work.links.github}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="shrink-0 text-f-xs tracking-[0.1em] text-c-muted border border-c-border rounded px-2.5 py-1 hover:text-c-neon hover:border-c-neon transition-colors duration-[220ms]"
                                    >
                                        GitHub
                                    </a>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

            </div>
        </section>
    );
}
