import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tsconfigPaths from "vite-tsconfig-paths";

// https://vite.dev/config/
export default defineConfig({
  build: {
    sourcemap: 'hidden',
  },
  server: {
    proxy: {
      '/api/hands-on': {
        target: 'https://devstation-svc.connect.huaweicloud.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/hands-on/, '/open-web-guest/v1/handson'),
      },
    },
  },
  plugins: [
    vue(),
    tsconfigPaths()
  ],
})
