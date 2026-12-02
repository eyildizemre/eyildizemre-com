import { useEffect, useState } from "react";
import { useUI } from "../../i18n/ui";

function ArrowUpIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" className="stroke-current" />
        </svg>
    );
}

// Shown only once the reader is more than two screens down, so short pages never get it.
// It sits at the end of main and is sticky, so it rides the bottom of the screen and
// stops above the footer instead of covering it.
export function BackToTop() {
    const ui = useUI();
    const [isFarDown, setIsFarDown] = useState(false);

    useEffect(() => {
        const update = () => setIsFarDown(window.scrollY > 2 * window.innerHeight);
        update();
        window.addEventListener("scroll", update, { passive: true });
        return () => window.removeEventListener("scroll", update);
    }, []);

    if (!isFarDown) return null;

    const scrollToTop = () => {
        const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    };

    return (
        <div className="sticky bottom-0 h-0 -translate-y-6 flex items-end justify-end px-6">
            <button
                onClick={scrollToTop}
                aria-label={ui.backToTop}
                className="flex items-center justify-center border border-c-border rounded p-[7px] bg-c-surface text-c-muted hover:border-c-neon hover:text-c-neon transition-colors duration-[220ms]"
            >
                <ArrowUpIcon />
            </button>
        </div>
    );
}
