import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(() => ({
  plugins: [react()],
  // Absolute base so nested routes (/notes, /quotes) resolve /assets correctly.
  base: '/',
}))
