import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Relative asset URLs: works inside the Mac app and at any website sub-path (e.g. GitHub Pages).
  base: './',
  plugins: [react(), tailwindcss()],
  clearScreen: false,
  envPrefix: ['VITE_', 'TAURI_ENV_*'],
  // The Mac app renders in the system WebKit; target older Safari so friends' older macOS versions work too.
  build: { target: 'safari13' },
  server: {
    port: 5173,
    strictPort: true,
    watch: { ignored: ['**/src-tauri/**'] },
  },
});
