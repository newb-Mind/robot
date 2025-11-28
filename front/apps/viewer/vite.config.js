import { defineConfig } from 'vite'
import { fileURLToPath } from 'url'
import react from "@vitejs/plugin-react";
import tailwindcss from '@tailwindcss/vite'
import path from "path";

const __dirname = path.dirname(fileURLToPath(import.meta.url))
// https://vite.dev/config/
export default defineConfig({
  plugins: [tailwindcss(), react()],
  alias: {
    "@repo/components": path.resolve(__dirname, "../../packages/components"),
  },
  server: {
    host: true,        // 0.0.0.0 바인딩
    port: 3000,        // 개발 서버 포트
    watch: {
      usePolling: true
    }
  },
  preview: {
    host: true,
    port: 3000,        // build 후 미리보기 포트
  }
})
