import type { NextConfig } from 'next';

const config: NextConfig = {
  reactStrictMode: true,
  // Lets a second build (for example one with the API unreachable) sit beside the main one.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  poweredByHeader: false,
  async redirects() {
    // Plan choice is the public plans page now; the step address still works.
    return [{ source: '/activate/plan', destination: '/plans', permanent: false }];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
        ],
      },
    ];
  },
};

export default config;
