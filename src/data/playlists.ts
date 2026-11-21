import type { Playlist, YearPlaylist } from "../types";

// The url becomes an iframe's src, so only Spotify playlists get through
function isPlaylist(value: unknown): value is Playlist {
    if (typeof value !== "object" || value === null) return false;
    const p = value as Record<string, unknown>;
    return typeof p.url === "string" && p.url.startsWith("https://open.spotify.com/playlist/")
        && typeof p.description === "string";
}

function isYearPlaylist(value: unknown): value is YearPlaylist {
    return isPlaylist(value) && "year" in value && typeof value.year === "number";
}

export const embedUrl = (playlist: Playlist) => playlist.url.replace("/playlist/", "/embed/playlist/");

// "şu sıralar": the playlist of the moment
export function parseNow(data: unknown): Playlist | null {
    return isPlaylist(data) ? data : null;
}

// Bilanço: anything that isn't a list of yearly playlists is rejected as a whole
export function parseBilanco(data: unknown): YearPlaylist[] | null {
    return Array.isArray(data) && data.every(isYearPlaylist) ? data : null;
}
