import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ command, isPreview }) => ({
  // GitHub Pages віддає сайт з https://arionmark1.github.io/IrenBeauty/, тому збірка йде з цим префіксом.
  // Dev-сервер лишається на корені (http://localhost:5173/), а preview віддає збірку з тим самим префіксом.
  base: command === 'build' || isPreview ? '/IrenBeauty/' : '/',
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
  ],
}))
