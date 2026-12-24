// A README's relative paths (docs/diagram.png, LICENSE) point into its repo, where GitHub
// resolves them. Rendered on this site they would resolve against the page's own URL and break,
// so they go back to the repo: images to the raw file, links to GitHub's page for the file.
// Absolute URLs, site paths ("/...") and #anchors are left as they are.
export function readmeUrlResolver(repo: string) {
    return (url: string, key: string): string => {
        if (url === "" || /^([a-z][a-z\d+.-]*:|[/#])/i.test(url)) return url;

        const base = key === "src"
            ? `https://raw.githubusercontent.com/${repo}/HEAD/`
            : `https://github.com/${repo}/blob/HEAD/`;
        return new URL(url, base).href;
    };
}
