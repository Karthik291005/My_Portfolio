import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// GitHub Pages serves this repository from /My_Portfolio/.
// Set BASE_PATH=/ when deploying to a root domain (Vercel, Netlify, custom domain).
export default defineConfig({
  base: process.env.BASE_PATH ?? '/My_Portfolio/',
  plugins: [react(), tailwindcss()],
  build: { target: 'es2022', chunkSizeWarningLimit: 1000 },
})
