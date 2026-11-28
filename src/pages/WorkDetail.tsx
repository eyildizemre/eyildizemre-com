import { useParams } from "react-router-dom";
import { useWorks } from "../hooks/useContent";
import { useUI } from "../i18n/ui";
import MessagePage from "../components/ui/MessagePage";
import NotFound from "./NotFound";
import { pageTitle, useTitle } from "../hooks/useTitle";

export default function WorkDetail() {
    const { slug } = useParams();
    const ui = useUI();
    const works = useWorks();

    // Same allowlist as CodeDetail: only creative works listed in works.json have a detail page
    const work = Array.isArray(works) ? works.find((w) => w.type === "creative" && w.slug === slug) : undefined;
    const isListed = work !== undefined;
    // An unlisted work shows NotFound, which sets its own title
    useTitle(work ? pageTitle(work.title) : null);

    // Whether the work is listed isn't known until the list arrives
    if (works === "loading") return null;
    if (works === "unavailable") return <MessagePage message={ui.content.unavailable} />;

    if (!isListed) return <NotFound />;
    return <h1>{slug}</h1>;
}
