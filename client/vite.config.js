import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Kliento užklausos /api persiunčiamos Express serveriui
  server: { port: 47110, strictPort: true, proxy: { '/api': process.env.API_URL || 'http://127.0.0.1:47111' } },
})
