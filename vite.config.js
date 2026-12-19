import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiPort = env.PORT || '5646'
  const apiTarget = env.API_URL || `http://127.0.0.1:${apiPort}`
  const clientPort = Number(env.VITE_PORT || 3000)

  return {
    plugins: [react(), tailwindcss()],
    server: {
      host: '127.0.0.1',
      port: clientPort,
      proxy: {
        '/api': {
          target: apiTarget,
          changeOrigin: true,
        },
        '/uploads': {
          target: apiTarget,
          changeOrigin: true,
        },
        '/socket.io': {
          target: apiTarget,
          changeOrigin: true,
          ws: true,
        },
      },
    },
  }
})
