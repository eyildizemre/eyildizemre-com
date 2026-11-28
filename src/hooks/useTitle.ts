import { useEffect } from "react";

const SITE = "eyildizemre";

export const HOME_TITLE = `${SITE} – Emre Yıldız`;

// The page's name first: a narrowed tab keeps only the start of its title,
// so this is what tells several tabs of the site apart. The en dash holds up in a
// tab's small sans-serif, where a middle dot shrinks to a speck.
export const pageTitle = (name: string) => `${name} – ${SITE}`;

// Sets the tab's title. null leaves it alone, for a page that hands the screen to
// another one (NotFound), whose own title must not be overwritten: a parent's
// effects run after its children's.
export function useTitle(title: string | null) {
    useEffect(() => {
        if (title !== null) document.title = title;
    }, [title]);
}
