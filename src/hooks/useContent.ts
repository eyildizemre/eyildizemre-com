import type { Lang } from "../types";
import { parseHome } from "../data/home";
import { parseBilanco, parseNow } from "../data/playlists";
import { parseSidebar } from "../data/sidebar";
import { parseWorks } from "../data/works";
import { originContent, useOrigin, type OriginContent } from "./useOrigin";

// The site's content, each a file on the origin server

const json = <T>(check: (data: unknown) => T | null) => (text: string) => check(JSON.parse(text));
const markdown = (text: string) => (text.trim() === "" ? null : text);

const home = originContent("home.json", json(parseHome));
export const useHome = () => useOrigin(home);

const works = originContent("works.json", json(parseWorks));
export const useWorks = () => useOrigin(works);

const sidebar = originContent("sidebar.json", json(parseSidebar));
export const useSidebar = () => useOrigin(sidebar);

const now = originContent("now.json", json(parseNow));
export const useNow = () => useOrigin(now);

const bilanco = originContent("bilanco.json", json(parseBilanco));
export const useBilanco = () => useOrigin(bilanco);

const about: Record<Lang, OriginContent<string>> = {
    tr: originContent("about.tr.md", markdown),
    en: originContent("about.en.md", markdown),
};
export const useAbout = (lang: Lang) => useOrigin(about[lang]);
