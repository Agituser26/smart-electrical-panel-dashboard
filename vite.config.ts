import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

// Vite plugin to generate 404.html fallback for GitHub Pages SPA routing
function githubPagesSpaFallback() {
  return {
    name: 'github-pages-spa-fallback',
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      const indexPath = path.join(distDir, 'index.html');
      const notFoundPath = path.join(distDir, '404.html');
      if (fs.existsSync(indexPath)) {
        fs.copyFileSync(indexPath, notFoundPath);
      }
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Set the base path to '/smart-electrical-panel-dashboard/' for GitHub Pages production build,
  // while preserving '/' for local development (or when overridden via VITE_BASE_PATH).
  const base = process.env.VITE_BASE_PATH || (mode === 'production' ? '/smart-electrical-panel-dashboard/' : '/');

  return {
    base,
    plugins: [react(), githubPagesSpaFallback()],
    server: {
      port: 3000,
      host: true,
    },
    build: {
      chunkSizeWarningLimit: 800,
      rollupOptions: {
        output: {
          manualChunks: {
            'vendor-react': ['react', 'react-dom'],
            'vendor-three': ['three'],
            'vendor-recharts': ['recharts'],
            'vendor-icons': ['lucide-react'],
          },
        },
      },
    },
  };
});
