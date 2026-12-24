export type Lang = "tr" | "en";

export type Localized = Record<Lang, string>;

// A section of the sidebar menu, its children listed when it's opened
export interface SidebarItem extends Localized {
    key: string;
    children: Localized[];
}

// A Spotify playlist with a line about it, shown on Home
export interface Playlist {
    url: string;
    description: string;
}

// Bilanço: one playlist per year
export interface YearPlaylist extends Playlist {
    year: number;
}

export interface Work {
    slug: string;
    title: string;
    description: Localized;
    type: "github" | "creative";
    status: "active" | "passively-maintained" | "completed" | "planned";
    current: boolean;
    tags: string[];
    year: number;
    links: {
        github?: string;
        live?: string;
    };
}

// Response shapes of the Pages Functions, shared by the functions and the client

// GET /api/repos
export interface Repo {
    slug: string;
    description: string | null;
    language: string | null;
    stars: number;
    forks: number;
    pushedAt: string;
    htmlUrl: string;
}

// GET /api/commits
export interface Commit {
    repo: string;
    subject: string;
    date: string;
    url: string;
}

// GET /api/contributions
export interface ContributionDay {
    contributionCount: number;
    date: string;
}

export interface Contributions {
    total: number;
    weeks: { contributionDays: ContributionDay[] }[];
}

// GET /api/works/:slug/manifest
export type WorkKind = "şiir" | "öykü";

export interface WorkManifest {
    slug: string;
    title: string;
    kind: WorkKind;
    preface: string | null;
    pageCount: number;
    // PDF points; every page of a work has the same size
    pageSize: { width: number; height: number };
    // pages[0] is page 1
    pages: string[];
}
