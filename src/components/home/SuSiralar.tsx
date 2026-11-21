import { useNow } from "../../hooks/useContent";
import { embedUrl } from "../../data/playlists";
import { useUI } from "../../i18n/ui";
import Note from "../ui/Note";

export default function SuSiralar() {
    const ui = useUI();
    const now = useNow();

    if (now === "loading") return null;
    if (now === "unavailable") return <Note>{ui.content.unavailable}</Note>;

    return (
        <div className="space-y-4">
            <p className="text-f-sm leading-relaxed text-c-muted font-serif italic">
                {now.description}
            </p>
            <iframe
                src={embedUrl(now)}
                height="152"
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy"
                className="w-11/12 rounded border-0 opacity-80"
            />
        </div>
    )
}
