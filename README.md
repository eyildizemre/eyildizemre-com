# eyildizemre.com

My personal site — a hub of my own, gathering the different sides of me in one place: code, writing, and the things I love. Not a portfolio so much as a home.

**Live:** https://eyildizemre.com

## How it works

The code and the content live apart. The site's code is in this repository and is deployed to Cloudflare Pages. What the site says (the list of works, the menu, the playlists, the about text) lives on a small server of its own and is fetched by the browser at runtime, so changing it needs no commit and no deploy. Data from GitHub comes through Pages Functions, which keep the token on the server.

```
browser
  │
  ├─► eyildizemre.com ─────────── Cloudflare Pages
  │     the app (static files)
  │     /api/* ── Pages Functions ──► GitHub API
  │
  └─► origin.eyildizemre.com ──── Cloudflare cache
                                     │ Cloudflare Tunnel
                                     ▼
                                  Caddy, on the server
                                  (listens on localhost only)
```

## The site

A single-page app: React and TypeScript, built with Vite, styled with Tailwind CSS. The interface is in Turkish and English. Theme, language and font size are kept in the browser and applied before the first paint, so a page never opens in the wrong theme and switches.

## Content lives apart from the code

Each content file (`works.json`, `sidebar.json`, `now.json`, `bilanco.json`, `about.tr.md`, `about.en.md`) is served from `origin.eyildizemre.com`:

- **On the server**, Caddy listens on localhost only. Cloudflare Tunnel connects it to Cloudflare from the inside, so the server has no port open to the web.
- **At the edge**, Cloudflare caches each file for five minutes and keeps serving its last copy if Caddy stops answering.
- **In the browser**, each file is fetched once per page load and given eight seconds. The content is edited by hand, so a malformed file is rejected as a whole rather than half-rendered. The last good copy is kept in the browser for when the server can't be reached.

## GitHub data

The Code page's cards, the commit heatmap and the recent commits come from three Pages Functions: `/api/repos`, `/api/contributions` and `/api/commits`. They call GitHub with a token that never reaches the browser, and the works list decides which repositories appear. A Function's response isn't cached at the edge on its own, so each one is kept in the data center's cache for an hour; without that, every visit reached GitHub, and a client in a loop could use up the token's hourly limit.

A repository's page shows its README, read straight from GitHub. This file is one of them.

## When things break

| What fails | What a visitor sees |
| --- | --- |
| Caddy | Cloudflare's last copy of each file |
| The tunnel or the server | The last good copy kept in their browser |
| A content file is malformed | The last good copy, as above |
| GitHub | Code's cards drawn from the works list, with a note; the heatmap and recent commits say they couldn't be fetched |
| All of the above, on a first visit | A short message that the page couldn't load right now |

## Pages, search and crawlers

- Every unknown path is answered with the app and a 200 by default. A middleware Function checks the path against the site's pages and the works list, and turns a missing page into a real 404.
- `/sitemap.xml` is built on each request from the same list, so an entry added to the works list appears in it without a commit.
- `robots.txt` turns away crawlers that collect text for AI training; search engines are welcome.
- The content server sends `X-Robots-Tag: noindex`, so its raw files stay out of search results while the site's pages can still use them.

## Tests

Vitest covers the logic that runs without a page: parsing the content files, loading them with their fallback, and matching the server's pages.
