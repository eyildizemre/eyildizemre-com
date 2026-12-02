import { useEffect, type ReactNode } from "react";
import { flushSync } from "react-dom";
import useLocalStorage from "../hooks/useLocalStorage";
import { PreferencesContext, type FontSize, type Preferences, type Theme } from "./PreferencesContext";
import type { Lang } from "../types";

function getDefaultLang(): Lang {
    if (!navigator.language.startsWith("tr"))
        return "en";
    else return "tr";
};

export function PreferencesProvider({ children }: { children: ReactNode }) {
    const [theme, setTheme] = useLocalStorage<Theme>("theme", "sepia");
    const [lang, setLang] = useLocalStorage<Lang>("lang", getDefaultLang());
    const [fontSize, setFontSize] = useLocalStorage<FontSize>("font-size", "md");

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
    }, [theme]);

    useEffect(() => {
        document.documentElement.setAttribute("lang", lang);
    }, [lang]);

    useEffect(() => {
        document.documentElement.setAttribute("data-font-size", fontSize);
    }, [fontSize]);

    // A theme change switches every color at once. Elements with color transitions of
    // their own (hovers, the dimmed header) would otherwise fade behind the rest, so
    // transitions are off while the new colors are computed: flushSync applies the theme,
    // reading offsetHeight forces the styles to be computed, then transitions come back.
    const changeTheme = (next: Theme) => {
        const root = document.documentElement;
        root.setAttribute("data-theme-switching", "");
        flushSync(() => setTheme(next));
        void document.body.offsetHeight;
        root.removeAttribute("data-theme-switching");
    };

    const value: Preferences = { theme, setTheme: changeTheme, lang, setLang, fontSize, setFontSize};

    return (
        <PreferencesContext.Provider value={value}>
            {children}
        </PreferencesContext.Provider>
    );
}
