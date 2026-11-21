import type { ReactNode } from "react";

// A short notice standing in for, or above, a page's content. Set like the
// playlist lines on Home, so it reads as part of the page, not as an alert.
export default function Note({ children, className = "" }: { children: ReactNode; className?: string }) {
    return (
        <p className={`text-f-sm leading-relaxed text-c-muted font-serif italic ${className}`}>
            {children}
        </p>
    );
}
