import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, (process as any).cwd(), '');
  return {
    plugins: [react()],
    base: './', // KLUCZOWE: Naprawia biały ekran na iOS (ścieżki względne)
    define: {
      'process.env.API_KEY': JSON.stringify(env.API_KEY),
      'process.env.REACT_APP_GOOGLE_CLIENT_ID': JSON.stringify(env.REACT_APP_GOOGLE_CLIENT_ID)
    },
    build: {
      outDir: 'dist',
      emptyOutDir: true,
    }
  };
});