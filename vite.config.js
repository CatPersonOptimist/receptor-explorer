import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// GitHub Pages ではリポジトリ名のサブパスで配信されるため、
// ワークフローから BASE_PATH を渡す。Vercel 等のルート配信では既定の "/" のまま。
export default defineConfig({
  base: process.env.BASE_PATH || "/",
  plugins: [react(), tailwindcss()],
});
