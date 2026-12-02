import { useWorks } from "../hooks/useContent";
import { pageTitle, useTitle } from "../hooks/useTitle";
import { useUI } from "../i18n/ui";
import { usePreferences } from "../context/PreferencesContext";
import { WorkCard } from "../components/works/WorkCard";
import MessagePage from "../components/ui/MessagePage";

export default function Works() {
    const ui = useUI();
    useTitle(pageTitle(ui.titles.works));
    const { lang } = usePreferences();
    const works = useWorks();

    // The list is the whole page, so without it the page says so, as About does
    if (works === "unavailable") return <MessagePage message={ui.content.unavailable} />;

    return (
        <section className="px-8 sm:px-16 pt-16 pb-20">
            <h1 className="sr-only">{ui.titles.works}</h1>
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
        </section>
    )
}
