import type { ReactNode } from "react";

// A short notice standing in for, or above, a page's content
export default function Note({ children, className = "" }: { children: ReactNode; className?: string }) {
    return (
        <p className={`text-f-xs tracking-[0.04em] leading-relaxed text-c-muted border-l-2 border-c-neon bg-c-bg-secondary rounded-r px-4 py-3 ${className}`}>
            {children}
        </p>
    );
}
