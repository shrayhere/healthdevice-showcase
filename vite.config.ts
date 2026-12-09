import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('three') || id.includes('@react-three')) return 'three-vendor';
          if (id.includes('katex') || id.includes('prism')) return 'math-code-vendor';
          if (id.includes('gsap') || id.includes('lenis')) return 'motion-vendor';
          return undefined;
        },
      },
    },
  },
});
