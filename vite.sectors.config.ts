import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import { resolve } from "node:path"

/** Classic IIFE for the sectors Tumble Deck on the static homepage. */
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
      entry: resolve(__dirname, "src/sectors-embed.tsx"),
      name: "AitkenSectorsTumble",
      formats: ["iife"],
      fileName: () => "sectors-tumble.js",
    },
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
        assetFileNames: "sectors-tumble.[ext]",
      },
    },
  },
})
