import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  // El tercer parámetro '' permite leer variables que NO empiezan con VITE_
  const env = loadEnv(mode, process.cwd(), '');

  const credentials = Buffer.from(
    `${env.ADMIN_API_USER}:${env.ADMIN_API_PASS}`,
  ).toString('base64');

  return {
    devtools: {
      // Remove this `apply` property to enable devtools for build as well
      apply: 'serve',
    },
    plugins: [react()],
    server: {
      proxy: {
        '/api': {
          target: env.ADMIN_API_URL,
          changeOrigin: true,
          secure: true,
          headers: {
            Authorization: `Basic ${credentials}`,
          },
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq) => {
              proxyReq.removeHeader('origin');
              proxyReq.removeHeader('referer');
            });
          },
        },
      },
    },
  };
});
