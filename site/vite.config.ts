import path from "path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  plugins: [react()],
  build: { rollupOptions: { input: { main: path.resolve(__dirname, "index.html"), preview: path.resolve(__dirname, "preview.html"), v2: path.resolve(__dirname, "v2.html") } } },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
