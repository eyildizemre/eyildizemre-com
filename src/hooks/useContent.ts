import { parseSidebar } from "../data/sidebar";
import { parseWorks } from "../data/works";
import { originContent, useOrigin } from "./useOrigin";

// The site's content, each a file on the origin server

const json = <T>(check: (data: unknown) => T | null) => (text: string) => check(JSON.parse(text));

const works = originContent("works.json", json(parseWorks));
export const useWorks = () => useOrigin(works);

const sidebar = originContent("sidebar.json", json(parseSidebar));
export const useSidebar = () => useOrigin(sidebar);
