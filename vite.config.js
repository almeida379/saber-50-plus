import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Porta da API Spring Boot; padrão 8080. Ex.: API_PORT=8081 npm run dev
const apiTarget = `http://127.0.0.1:${process.env.API_PORT || 8080}`

export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    proxy: {
      '/api': { target: apiTarget, changeOrigin: true },
      '/media': { target: apiTarget, changeOrigin: true },
    },
  },
})
