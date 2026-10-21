import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Functions run under `npm run dev:functions`; the dev server forwards /api to them
  server: {
    proxy: {
      '/api': 'http://127.0.0.1:8788',
    },
  },
})
