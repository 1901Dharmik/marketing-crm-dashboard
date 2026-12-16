import tailwindcss from "@tailwindcss/vite"
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  // server: {
  //   port: 3000,
  //   host: "0.0.0.0",
  // },
  optimizeDeps: {
    holdUntilCrawlEnd: false,
  },
  plugins: [
    react(),
    tailwindcss(),
    ...(command === "build" ? [babel({ presets: [reactCompilerPreset()] })] : []),
  ],
  resolve: {
    alias: {
      "@": `${import.meta.dirname}/src`,
    },
  },
}))
