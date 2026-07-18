import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(() => ({
  plugins: [react()],
  // Relative base makes one build work on localhost, /personal, and custom domains.
  base: './',
}))
