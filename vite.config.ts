import { defineConfig } from 'vite';

export default defineConfig({
  root: 'client',
  publicDir: 'public',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
  },
  server: {
    port: 5173,
    proxy: {
      // 개발 중 API 요청을 Express 서버로 프록시
      '/form_receive': 'http://localhost:3000',
    },
  },
});
