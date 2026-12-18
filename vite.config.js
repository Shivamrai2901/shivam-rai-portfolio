import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// No manual chunking: Three.js stays inside the lazily imported Scene chunk, so phones
// (which never import Scene) never download it. A manual vendor chunk pulled shared
// React internals into it and forced every page load to fetch the whole 3D engine.
export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1200,
  },
})
