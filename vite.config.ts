import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

// baslat.bat ile açılan localhost:3000 adresinde PHP çalışmaz. Bu yüzden /api isteklerini
// WAMP/XAMPP'taki Apache'ye yönlendiriyoruz; böylece başvurular MySQL (ubatam_db) veritabanına yazılır.
// Gerekirse değiştirmek için: WAMP_URL (örn. http://localhost:8080) ve WAMP_PATH (örn. /ubatam)
const WAMP_URL = process.env.WAMP_URL || 'http://localhost';
const WAMP_PATH = process.env.WAMP_PATH || '/' + encodeURI(path.basename(path.resolve('.')));

export default defineConfig(() => {
  return {
    base: './',
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve('.'),
      },
    },
    server: {
      proxy: {
        '/api': {
          target: WAMP_URL,
          changeOrigin: true,
          rewrite: (p: string) => WAMP_PATH + p,
        },
      },
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

