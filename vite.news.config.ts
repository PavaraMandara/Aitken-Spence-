import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import { resolve } from "node:path"

/** Classic IIFE for the Latest News stagger deck on the static homepage. */
export default defineConfig({
  plugins: [react(), tailwindcss()],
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
      entry: resolve(__dirname, "src/news-stagger-embed.tsx"),
      name: "AitkenNewsStagger",
      formats: ["iife"],
      fileName: () => "news-stagger.js",
    },
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
        assetFileNames: "news-stagger.[ext]",
      },
    },
  },
})
