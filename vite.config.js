import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { CONTENT_ORIGIN } from './src/data/origin.ts'

// Starts the content files most pages wait on while the script is still
// downloading, instead of after it runs: the sidebar's list is on every page,
// works.json holds what Home, Works and Code show first. Build only: in
// development the content comes from the local copy, and these would fail CORS.
const preloadContent = {
  name: 'preload-content',
  apply: 'build',
  transformIndexHtml: () =>
    ['sidebar.json', 'works.json'].map((file) => ({
      tag: 'link',
      attrs: { rel: 'preload', href: `${CONTENT_ORIGIN}/${file}`, as: 'fetch', crossorigin: true },
      injectTo: 'head',
    })),
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), preloadContent],
  // Functions run under `npm run dev:functions`; the dev server forwards /api to them.
  // /origin goes to the local copy of the origin server (`npm run origin`).
  server: {
    proxy: {
      '/api': 'http://127.0.0.1:8788',
      '/origin': {
        target: 'http://127.0.0.1:8790',
        rewrite: (path) => path.replace(/^\/origin/, ''),
      },
    },
  },
})
