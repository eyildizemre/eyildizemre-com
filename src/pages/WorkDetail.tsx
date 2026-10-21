import { useParams } from "react-router-dom";
import { works } from "../data/works";
import NotFound from "./NotFound";

export default function WorkDetail() {
    const { slug } = useParams();

    // Same allowlist as CodeDetail: only creative works listed in works.ts have a detail page
    const isListed = works.some((work) => work.type === "creative" && work.slug === slug);

    if (!isListed) return <NotFound />;
    return <h1>{slug}</h1>;
}
