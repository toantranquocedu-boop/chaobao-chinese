import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'vendor-react'
          }
          if (id.includes('node_modules/lucide-react')) {
            return 'vendor-icons'
          }
          if (id.includes('node_modules/hanzi-writer')) {
            return 'vendor-hanzi'
          }
          if (id.includes('/src/data/hsk5RealExams') || id.includes('/src/data/hsk5ExtraExams') || id.includes('/src/data/hsk5Cbt')) {
            return 'data-hsk5-exams'
          }
          if (id.includes('/src/data/hsk5Vol2Standard') || id.includes('/src/data/hsk5Standard') || id.includes('/src/data/hsk5Volume2')) {
            return 'data-hsk5-course'
          }
          if (id.includes('/src/data/hsk23') || id.includes('/src/data/hsk2Boost') || id.includes('/src/data/hsk3Boost')) {
            return 'data-hsk23'
          }
        },
      },
    },
  },
})
