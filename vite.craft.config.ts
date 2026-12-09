import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import { resolve } from "node:path"

/** Classic IIFE build for embedding on the static homepage (file:// safe). */
export default defineConfig({
  plugins: [react()],
  define: {
    "process.env.NODE_ENV": JSON.stringify("production"),
  },
  resolve: {
    alias: {
      "@": resolve(__dirname, "."),
    },
  },
  build: {
    emptyOutDir: false,
    outDir: "js",
    lib: {
      entry: resolve(__dirname, "src/craft-embed.tsx"),
      name: "AitkenCraft",
      formats: ["iife"],
      fileName: () => "craft-embed.js",
    },
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
        assetFileNames: "craft-embed.[ext]",
      },
    },
  },
})
