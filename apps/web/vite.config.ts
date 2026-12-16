import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');

  // Owner-approved development phase: make the three seeded demo roles visible
  // on the deployed login page unless an environment explicitly disables them.
  const demoMode = env.VITE_ACADEMY_DEMO_MODE ?? 'true';
  const demoAccess = env.VITE_ACADEMY_DEMO_ACCESS ?? 'true';

  return {
    plugins: [react()],
    build: { manifest: true },
    define: {
      'import.meta.env.VITE_ACADEMY_DEMO_MODE': JSON.stringify(demoMode),
      'import.meta.env.VITE_ACADEMY_DEMO_ACCESS': JSON.stringify(demoAccess),
    },
  };
});
