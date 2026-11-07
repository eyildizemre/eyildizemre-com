import type { Work } from "../types";

// The server holding the site's content, behind Cloudflare's cache
export const CONTENT_ORIGIN = "https://origin.eyildizemre.com";

const isString = (value: unknown): value is string => typeof value === "string";

function isWork(value: unknown): value is Work {
    if (typeof value !== "object" || value === null) return false;
    const w = value as Record<string, unknown>;
    const description = w.description as Record<string, unknown> | null | undefined;
    return isString(w.slug)
        && isString(w.title)
        && isString(description?.tr)
        && isString(description?.en)
        && (w.type === "github" || w.type === "creative")
        && (w.status === "active" || w.status === "completed" || w.status === "planned")
        && typeof w.current === "boolean"
        && Array.isArray(w.tags) && w.tags.every(isString)
        && typeof w.year === "number"
        && typeof w.links === "object" && w.links !== null;
}

// The list is edited by hand on the server, so a mistake there must not reach
// the pages: anything that isn't a list of works is rejected as a whole
export function parseWorks(data: unknown): Work[] | null {
    return Array.isArray(data) && data.every(isWork) ? data : null;
}

export const works: Work[] = [
    {
    slug: "migr",
    title: "migr",
    description: {
      en: "migr moves your home folder, packages, and desktop settings from one Linux installation to another, across distributions too: back up to a drive, reinstall, restore.",
      tr: "migr; ev dizininizi, paketlerinizi ve masaüstü ayarlarınızı bir Linux kurulumundan diğerine, farklı dağıtım olsa bile, taşır: bir sürücüye yedekle, yeniden kur, her şeyi geri getir.",
    },
    type: "github",
    status: "completed",
    current: true, // Üzerinde aktif çalıştığım projeler bu property ile takip edilecek.
    tags: ["C", "CLI", "Linux", "POSIX"],
    year: 2026,
    links: {
      github: "https://github.com/eyildizemre/migr",
    },
  },
  {
    slug: "eyildizemre-com",
    title: "eyildizemre.com",
    description: {
      en: "Personal site. Designed to be a hub for all my work, not just software. Built with React, Vite, and Tailwind CSS.",
      tr: "Kişisel site. Yalnızca yazılım değil, tüm işlerimin bir araya geldiği bir merkez olarak tasarlandı. React, Vite ve Tailwind CSS ile yapıldı.",
    },
    type: "github",
    status: "active",
    current: true,
    tags: ["React", "Vite", "Tailwind CSS"],
    year: 2026,
    links: {
      github: "https://github.com/eyildizemre/eyildizemre-com",
      live: "https://eyildizemre.com",
    },
  },
];
