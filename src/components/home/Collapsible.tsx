import { useState, type ReactNode } from "react";

// Section that collapses on mobile (closed by default so it doesn't push the rest of
// the page down), and is always expanded on md+ where it sits as a grid column.
export default function Collapsible({ title, children }: { title: string; children: ReactNode }) {
    const [open, setOpen] = useState(false);

    const titleClass = "text-f-xs tracking-[0.14em] text-c-muted";

    return (
        <div>
            {/* mobile: the heading holds the toggle (the usual disclosure pattern) */}
            <h2 className="md:hidden">
                <button
                    type="button"
                    onClick={() => setOpen(!open)}
                    aria-expanded={open}
                    className="w-full flex items-center justify-between"
                >
                    <span className={titleClass}>{title}</span>
                    <span
                        aria-hidden="true"
                        className={`text-[10px] text-c-muted transition-transform duration-[200ms] ${
                            open ? "rotate-90" : ""
                        }`}
                    >
                        ▶
                    </span>
                </button>
            </h2>

            {/* desktop: plain label */}
            <h2 className={`hidden md:block ${titleClass}`}>{title}</h2>

            {/* content: follows the toggle on mobile, always open on md+ */}
            <div className={`mt-6 ${open ? "block" : "hidden"} md:block`}>
                {children}
            </div>
        </div>
    );
}
