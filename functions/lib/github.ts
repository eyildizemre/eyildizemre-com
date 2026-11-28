// Shared by the GitHub Functions. Exports no request handler, so it is not a route.

export interface GitHubEnv {
    GITHUB_TOKEN: string;
}

export const OWNER = "eyildizemre";

export const githubHeaders = (token: string) => ({
    "Authorization": `Bearer ${token}`,
    "User-Agent": "eyildizemre-com",
    "Accept": "application/vnd.github+json",
});
