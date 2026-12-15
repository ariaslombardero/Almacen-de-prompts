/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 3006,
    host: '127.0.0.1',
  },
  // React y la interfaz van en el bloque principal; Word, PDF, Excel y la IA se cargan aparte al usarlos
  build: { chunkSizeWarningLimit: 600 },
  test: { include: ['src/**/*.test.ts'] },
});
