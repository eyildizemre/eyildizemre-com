import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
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
