import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

// Shared markdown renderer — feeds READMEs now and authored content later.
// Default export so it lazy-loads cleanly: React.lazy(() => import("../ui/Markdown")).
// `prose` = @tailwindcss/typography structure; `prose-ey` = our theme mapping (index.css).
// remarkGfm adds GitHub-flavored markdown (tables, task lists, strikethrough, autolinks).
// `max-w-none` drops prose's own 65ch cap: the surrounding frame sets the line length,
// otherwise the text stops short of the frame's right edge at the default font size.
export default function Markdown({ children }: { children: string }) {
    return (
        <div className="prose prose-ey max-w-none">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
        </div>
    );
}
