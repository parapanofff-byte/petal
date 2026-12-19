import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages serves the site at https://<user>.github.io/<repo>/
// The deploy workflow passes the repo name as VITE_BASE, e.g. "/petal/".
// For a custom domain or a <user>.github.io repo, set VITE_BASE="/".
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    base: env.VITE_BASE || '/petal/',
    plugins: [react()],
    build: { outDir: 'dist', sourcemap: false },
  };
});
