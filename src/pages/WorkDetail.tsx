import { useParams } from "react-router-dom";
import { useWorks } from "../hooks/useContent";
import { useUI } from "../i18n/ui";
import MessagePage from "../components/ui/MessagePage";
import NotFound from "./NotFound";

export default function WorkDetail() {
    const { slug } = useParams();
    const ui = useUI();
    const works = useWorks();

    // Whether the work is listed isn't known until the list arrives
    if (works === "loading") return null;
    if (works === "unavailable") return <MessagePage message={ui.content.unavailable} />;

    // Same allowlist as CodeDetail: only creative works listed in works.json have a detail page
    const isListed = works.some((work) => work.type === "creative" && work.slug === slug);

    if (!isListed) return <NotFound />;
    return <h1>{slug}</h1>;
}
