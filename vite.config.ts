import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('node_modules')) {
            if (id.includes('three') || id.includes('@react-three')) {
              return 'vendor-three';
            }
            if (id.includes('lucide-react')) {
              return 'vendor-icons';
            }
            if (
              id.includes('/react/') ||
              id.includes('/react-dom/') ||
              id.includes('/scheduler/') ||
              id.includes('\\react\\') ||
              id.includes('\\react-dom\\') ||
              id.includes('\\scheduler\\')
            ) {
              return 'vendor-react';
            }
          }
          if (
            id.includes('src/data/quizGamesData') ||
            id.includes('src/data/extraSubjectQuizzes') ||
            id.includes('src\\data\\quizGamesData') ||
            id.includes('src\\data\\extraSubjectQuizzes')
          ) {
            return 'data-quizzes';
          }
          if (
            id.includes('src/data/antropologiData') ||
            id.includes('src/data/pknData') ||
            id.includes('src\\data\\antropologiData') ||
            id.includes('src\\data\\pknData')
          ) {
            return 'data-social';
          }
          return undefined;
        },
      },
    },
  },
});
