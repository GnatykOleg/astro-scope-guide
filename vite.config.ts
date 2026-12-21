import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
// GitHub Pages serves the site under /<repo-name>/, so CI needs a base path
export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/astro-scope-guide/' : '/',
  plugins: [react(), tailwindcss()],
  test: { include: ['src/**/*.test.ts'] },
})
