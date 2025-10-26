import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,       // bind 0.0.0.0 for container access
    port: 5173,
    strictPort: true
  },
  preview: {
    host: true,       // bind 0.0.0.0 for container access
    port: 5173,
    strictPort: true
  }
})