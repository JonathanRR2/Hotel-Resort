import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: '/',
        destination: '/enviar-ganadores',
        permanent: false,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/enviar-ganadores',
        destination: '/EnviarGanadores',
      },
    ];
  },
};

export default nextConfig;
