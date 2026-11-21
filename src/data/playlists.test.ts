import { expect, test } from "vitest";
import { embedUrl, parseBilanco, parseNow } from "./playlists";

const playlist = {
    url: "https://open.spotify.com/playlist/2XFJO9WP4Y2YZ0vsHsiCPK",
    description: "kafama takılan parçalar.",
};

test("a playlist is accepted and embedded", () => {
    expect(parseNow(playlist)).toEqual(playlist);
    expect(embedUrl(playlist)).toBe("https://open.spotify.com/embed/playlist/2XFJO9WP4Y2YZ0vsHsiCPK");
});

test("only Spotify playlists are accepted", () => {
    expect(parseNow({ ...playlist, url: "javascript:alert(1)" })).toBeNull();
    expect(parseNow({ ...playlist, url: "https://example.com/playlist/x" })).toBeNull();
    expect(parseNow({ ...playlist, description: undefined })).toBeNull();
    expect(parseNow(null)).toBeNull();
});

test("a list of yearly playlists is accepted", () => {
    expect(parseBilanco([{ ...playlist, year: 2026 }])).toEqual([{ ...playlist, year: 2026 }]);
    expect(parseBilanco([])).toEqual([]);
});

test("one malformed year rejects the whole list", () => {
    expect(parseBilanco([{ ...playlist, year: 2026 }, playlist])).toBeNull();
    expect(parseBilanco([{ ...playlist, year: 2026, url: "https://example.com" }])).toBeNull();
    expect(parseBilanco({ ...playlist, year: 2026 })).toBeNull();
});
