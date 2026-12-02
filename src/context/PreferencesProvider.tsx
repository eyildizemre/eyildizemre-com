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

    // The new theme is rendered inside a view transition, which cross-fades the whole
    // page at once. Without one (no support, or reduced motion) the theme just switches.
    const changeTheme = (next: Theme) => {
        const apply = () => flushSync(() => setTheme(next));
        if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) apply();
        else document.startViewTransition(apply);
    };

    const value: Preferences = { theme, setTheme: changeTheme, lang, setLang, fontSize, setFontSize};

    return (
        <PreferencesContext.Provider value={value}>
            {children}
        </PreferencesContext.Provider>
    );
}
