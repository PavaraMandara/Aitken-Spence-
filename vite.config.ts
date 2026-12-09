import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import { resolve } from "node:path"

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: "./",
  resolve: {
    alias: {
      "@": resolve(__dirname, "."),
    },
  },
  build: {
    rollupOptions: {
      input: {
        experience: resolve(__dirname, "experience.html"),
      },
    },
  },
  server: {
    open: "/experience.html",
  },
})
