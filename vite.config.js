import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command }) => ({
  plugins: [react()],
  server: {
    open: '/react.html',
  },
  define: command === 'build'
    ? { 'process.env.NODE_ENV': JSON.stringify('production') }
    : {},
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    lib: {
      entry: 'src/react-entry.js',
      name: 'ReactBridge',
      formats: ['iife'],
      fileName: () => 'react-bundle.js',
      cssFileName: 'react-bundle',
    },
  },
}));
