import type { Playlist } from "../types";

// The url becomes an iframe's src, so only Spotify playlists get through
function isPlaylist(value: unknown): value is Playlist {
    if (typeof value !== "object" || value === null) return false;
    const p = value as Record<string, unknown>;
    return typeof p.url === "string" && p.url.startsWith("https://open.spotify.com/playlist/")
        && typeof p.description === "string";
}

export const embedUrl = (playlist: Playlist) => playlist.url.replace("/playlist/", "/embed/playlist/");

// "şu sıralar": the playlist of the moment
export function parseNow(data: unknown): Playlist | null {
    return isPlaylist(data) ? data : null;
}
