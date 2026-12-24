import { useState, useEffect, lazy, Suspense } from "react";
import { useParams } from "react-router-dom";
import { useUI } from "../i18n/ui";
import { useWorks } from "../hooks/useContent";
import MessagePage from "../components/ui/MessagePage";
import NotFound from "./NotFound";
import { pageTitle, useTitle } from "../hooks/useTitle";
import { readmeUrlResolver } from "../utils/readmeUrl";

const Markdown = lazy(() => import("../components/ui/Markdown"));

const OWNER = "eyildizemre";

export default function CodeDetail() {
    const { slug } = useParams();
    const [readme, setReadme] = useState<string | null>(null);
    const [failed, setFailed] = useState(false);
    const ui = useUI();
    const works = useWorks();

    // Same allowlist as the Code page: only repos listed in works.json have a detail page
    const isListed = Array.isArray(works) && works.some((work) => work.type === "github" && work.slug === slug);
    // An unlisted repo shows NotFound, which sets its own title
    useTitle(isListed && slug ? pageTitle(slug) : null);

    useEffect(() => {
        if (!isListed) return;

        // Set by the cleanup when the slug changes, so a late response for the
        // previous repo can't overwrite the current one.
        let ignore = false;

        async function fetchData() {
            try {
                const res = await fetch(`https://raw.githubusercontent.com/${OWNER}/${slug}/HEAD/README.md`, {
                    // A request GitHub never answers would leave the frame empty with no message
                    signal: AbortSignal.timeout(8000),
                });
                if (!res.ok) throw new Error(`GitHub related error. Status: ${res.status}`);
                const text = await res.text();
                if (ignore) return;
                setReadme(text);
                setFailed(false);
            } catch {
                if (!ignore) setFailed(true);
            }
        }
        fetchData();

        return () => { ignore = true; };
    }, [slug, isListed]);

    // Whether the repo is listed isn't known until the list arrives
    if (works === "loading") return null;
    if (works === "unavailable") return <MessagePage message={ui.content.unavailable} />;
    if (!isListed) return <NotFound />;

    return (
        <section className="px-8 sm:px-16 pt-16 pb-20">
            <div className="max-w-2xl mx-auto">
                {/* labeled frame — editor file-panel motif, as on About */}
                <div className="border border-c-border rounded-lg overflow-hidden">
                    <div className="flex items-center justify-between gap-4 border-b border-c-border bg-c-bg-secondary px-5 py-2.5">
                        <span className="font-mono text-f-2xs tracking-[0.06em] text-c-muted">README.md</span>
                        <a
                            href={`https://github.com/${OWNER}/${slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="shrink-0 font-mono text-f-2xs tracking-[0.06em] text-c-muted hover:text-c-neon transition-colors duration-[220ms]"
                        >
                            GitHub ↗
                        </a>
                    </div>
                    <div className="px-6 py-7 sm:px-8">
                        <Suspense fallback={<p className="text-c-muted">...</p>}>
                            {/* The README's own "#" heading is the page's h1; without a README the repo name stands in for it */}
                            <Markdown resolveUrl={readmeUrlResolver(`${OWNER}/${slug}`)}>
                                {failed ? `# ${slug}\n\n${ui.codedetail.placeholder}` : readme ?? ""}
                            </Markdown>
                        </Suspense>
                    </div>
                </div>
            </div>
        </section>
    );
}