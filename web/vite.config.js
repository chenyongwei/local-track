import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const API_TARGET = process.env.LT_API_TARGET || "http://localhost:4178";

// 开发时把 /api 代理到后端；生产由后端静态托管 dist。
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5178,
    proxy: {
      "/api": { target: API_TARGET, changeOrigin: true },
    },
  },
  build: { outDir: "dist", emptyOutDir: true },
});
