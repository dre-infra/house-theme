import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [tailwindcss()],
  build: {
    lib: { entry: 'src/index.tsx', formats: ['es'], fileName: 'index', cssFileName: 'components' },
    cssMinify: false,
    rolldownOptions: {
      external: [/^react($|\/)/, 'radix-ui', 'class-variance-authority', 'lucide-react'],
    },
  },
})
