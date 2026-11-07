import { Link } from "react-router-dom";
import { useUI } from "../../i18n/ui";

// A page that is only a message and a way home: the 404 page, and pages whose
// content can't be loaded
export default function MessagePage({ label, message }: { label?: string; message: string }) {
    const ui = useUI();

    return (
        <section className="px-8 sm:px-16 pt-24 pb-20">
            {label && <p className="text-f-xs tracking-[0.2em] text-c-muted mb-5">{label}</p>}
            <h1 className="text-[32px] sm:text-[44px] leading-tight tracking-[-0.01em] text-c-text font-serif whitespace-pre-line">
                {message}
            </h1>
            <Link
                to="/"
                className="inline-block mt-10 text-f-sm sm:text-f-base tracking-[0.08em] text-c-muted hover:text-c-neon transition-colors duration-[220ms]"
            >
                {ui.notFound.home}
            </Link>
        </section>
    );
}
