import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');

  // Owner-approved development phase: the public preview must expose the three
  // seeded, local-only demo roles on /login, even if the Pages environment has
  // stale false values. These identities never authenticate to Supabase.
  const demoMode = 'true';
  const demoAccess = 'true';

  const sourceCommit = process.env.CF_PAGES_COMMIT_SHA || process.env.GITHUB_SHA || 'local';
  return {
    plugins: [
      react(),
      {
        name: 'wird-source-commit-fingerprint',
        transformIndexHtml() {
          return [{ tag: 'meta', attrs: { name: 'wird-build-commit', content: sourceCommit }, injectTo: 'head' }];
        },
      },
    ],
    // Keep the Quran.ws wrapper out of dependency prebundling: its wasmUrl is
    // resolved relative to web/index.mjs and must continue to point at web/qvp_ffi.wasm
    // in the Vite dev fixture as well as in the production build.
    optimizeDeps: { exclude: ['@quran.ws/engine'] },
    build: { manifest: true },
    define: {
      'import.meta.env.VITE_ACADEMY_DEMO_MODE': JSON.stringify(demoMode),
      'import.meta.env.VITE_ACADEMY_DEMO_ACCESS': JSON.stringify(demoAccess),
    },
  };
});
