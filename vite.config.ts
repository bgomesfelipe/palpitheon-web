import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    // Em dev, o Vite repassa /api para a API (perfil "http" do launchSettings). Front e API
    // ficam na mesma origem, como em produção com o Caddy, e o cookie de sessão funciona.
    proxy: {
      '/api': process.env.API_URL ?? 'http://localhost:5181',
    },
  },
})
