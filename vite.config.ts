import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// هذا الملف ضروري لتحويل الكود من صيغة التطوير إلى صيغة جاهزة للاستضافة (Production Build)
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist', // المجلد الذي سيتم رفعه للاستضافة
    sourcemap: false,
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'firebase/app', 'firebase/auth', 'firebase/firestore', 'lucide-react']
        }
      }
    }
  },
  server: {
    port: 3000,
  }
});