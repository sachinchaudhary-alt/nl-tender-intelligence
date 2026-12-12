// Configure React, Tailwind and the source-path alias.
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
// Enable React compilation and Tailwind stylesheet generation.
  plugins: [react(), tailwindcss()],
  resolve: {
// Resolve the shared source alias used by sample screens.
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
})
