import { useWorks } from "../hooks/useContent";
import { useUI } from "../i18n/ui";
import { usePreferences } from "../context/PreferencesContext";
import { WorkCard } from "../components/works/WorkCard";
import Note from "../components/ui/Note";

export default function Works() {
    const ui = useUI();
    const { lang } = usePreferences();
    const works = useWorks();

    return (
        <section className="px-8 sm:px-16 pt-16 pb-20">
            {works === "unavailable" ? <Note>{ui.content.unavailable}</Note> : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {works !== "loading" && works.map((work) => (
                        <WorkCard
                            key={work.slug}
                            title={work.title}
                            description={work.description[lang]}
                            tags={work.tags}
                            type={work.type}
                            year={work.year}
                            githubUrl={work.links.github}
                            liveUrl={work.links.live}
                            to={work.type === "github" ? `/code/${work.slug}` : `/works/${work.slug}`}
                        />
                    ))}
                </div>
            )}
        </section>
    )
}
