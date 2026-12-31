import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  publicDir: 'public',
  build: {
    // One page per task list
    rollupOptions: { input: ['index.html', 'movies/index.html'] },
  },
})
