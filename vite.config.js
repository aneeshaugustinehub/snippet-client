import react from '@vitejs/plugin-react'
import {defineConfig} from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',      // Listen on all interfaces so your phone can reach it
    port: 5173,            // Set your desired port here
    strictPort: true,      // True forces Vite to only use this exact port
    proxy: {
      // Forward /api requests to the backend, stripping the /api prefix
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
      // Forward Socket.io WebSocket connections to the backend
      '/socket.io': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        ws: true,
      },
    }
  }
});
