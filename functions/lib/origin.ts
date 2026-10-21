// Shared by the reader Functions. Exports no request handler, so it is not a route.

export interface ReaderEnv {
    // Base URL of the store holding manifests and page files
    ORIGIN_URL: string;
}

// Checked before a value reaches an origin path, so "../" can't walk out of a work
export const SAFE_NAME = /^[a-z0-9-]+$/;

export function fromOrigin(env: ReaderEnv, path: string): Promise<Response> {
    return fetch(`${env.ORIGIN_URL}/${path}`);
}

// Visitors get no detail; the cause goes to the Functions log
export function failure(where: string, cause: unknown): Response {
    console.error(`reader ${where}: ${String(cause)}`);
    return new Response(JSON.stringify({ error: "reader" }), {
        status: 502,
        headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
}

export const notFound = () => new Response(null, { status: 404 });
