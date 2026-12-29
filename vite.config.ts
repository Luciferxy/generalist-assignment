import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Relative paths, so the build works on GitHub Pages (/repo-name/) and any other host.
  base: './',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 1500 },
})
