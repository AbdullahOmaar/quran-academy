import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');

  // Demo fixtures are opt-in per build environment. .env.development keeps
  // local quick access enabled; production/preview builds stay disabled unless
  // their environment explicitly opts in. Never override deployment settings.
  const demoMode = env.VITE_ACADEMY_DEMO_MODE === 'true' ? 'true' : 'false';
  const demoAccess = env.VITE_ACADEMY_DEMO_ACCESS === 'true' ? 'true' : 'false';
  const quickAccess = env.VITE_ACADEMY_QUICK_ACCESS === 'true' ? 'true' : 'false';

  const sourceCommit = process.env.CF_PAGES_COMMIT_SHA || process.env.GITHUB_SHA || 'local';
  return {
    plugins: [
      react(),
      {
        name: 'wird-source-commit-fingerprint',
        transformIndexHtml() {
          return [{ tag: 'meta', attrs: { name: 'wird-build-commit', content: sourceCommit }, injectTo: 'head' }];
        },
        writeBundle(outputOptions) {
          const workerPath = resolve(outputOptions.dir || 'dist', 'sw.js');
          const worker = readFileSync(workerPath, 'utf8');
          const placeholder = "const BUILD_RELEASE='__WIRD_RELEASE__';";
          if (!worker.includes(placeholder)) throw new Error('The public service worker release placeholder is missing.');
          writeFileSync(workerPath, worker.replace(placeholder, "const BUILD_RELEASE=" + JSON.stringify(sourceCommit) + ";"));
        },
      },
    ],
    build: { manifest: true },
    define: {
      'import.meta.env.VITE_ACADEMY_DEMO_MODE': JSON.stringify(demoMode),
      'import.meta.env.VITE_ACADEMY_DEMO_ACCESS': JSON.stringify(demoAccess),
      'import.meta.env.VITE_ACADEMY_QUICK_ACCESS': JSON.stringify(quickAccess),
    },
  };
});
