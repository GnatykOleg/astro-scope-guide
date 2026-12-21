import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// На GitHub Pages сайт відкривається за /<назва репозиторію>/, тому в CI потрібен base
export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/astro-scope-guide/' : '/',
  plugins: [react(), tailwindcss()],
})
