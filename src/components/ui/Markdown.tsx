import ReactMarkdown, { defaultUrlTransform, type Components } from "react-markdown";
import { Link } from "react-router-dom";
import remarkGfm from "remark-gfm";

// A path on this site goes through the router, so following it doesn't reload the page.
// Anything else (other sites, "//host" links, mailto:, #anchors) stays a plain link.
// A markdown link carries only these three: [children](href "title").
const components: Components = {
    a: ({ href, title, children }) =>
        href?.startsWith("/") && !href.startsWith("//")
            ? <Link to={href} title={title}>{children}</Link>
            : <a href={href} title={title}>{children}</a>,
    // An image far down a long text shouldn't hold up the page's first load
    img: ({ src, alt, title }) => <img src={src} alt={alt} title={title} loading="lazy" />,
};

interface MarkdownProps {
    children: string;
    // Rewrites a link's or an image's URL after the default filter has dropped unsafe ones
    // (javascript: and the like); key is the attribute, "href" or "src".
    resolveUrl?: (url: string, key: string) => string;
}

// Shared markdown renderer — feeds READMEs now and authored content later.
// Default export so it lazy-loads cleanly: React.lazy(() => import("../ui/Markdown")).
// `prose` = @tailwindcss/typography structure; `prose-ey` = our theme mapping (index.css).
// remarkGfm adds GitHub-flavored markdown (tables, task lists, strikethrough, autolinks).
// `max-w-none` drops prose's own 65ch cap: the surrounding frame sets the line length,
// otherwise the text stops short of the frame's right edge at the default font size.
export default function Markdown({ children, resolveUrl }: MarkdownProps) {
    const urlTransform = resolveUrl
        ? (url: string, key: string) => resolveUrl(defaultUrlTransform(url), key)
        : defaultUrlTransform;

    return (
        <div className="prose prose-ey max-w-none">
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={components} urlTransform={urlTransform}>
                {children}
            </ReactMarkdown>
        </div>
    );
}
