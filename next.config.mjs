/** @type {import('next').NextConfig} */
const nextConfig = {
  // dev server only: extra hosts allowed to reach it, e.g. your own
  // `tailscale serve` hostname for phone testing. Set DEV_ALLOWED_ORIGINS in
  // .env.local (comma-separated) so it stays out of the repo; Next blocks
  // other origins in development
  allowedDevOrigins: (process.env.DEV_ALLOWED_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  cacheComponents: true,
  // true makes most page views prefetch the home page with the session, a function call each, and pages 10 KB heavier
  partialPrefetching: false,
  experimental: {
    globalNotFound: true,
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      // Trailhead rank logos
      new URL('https://res.cloudinary.com/trailhead/image/upload/public-trailhead/assets/images/ranks/**'),
    ],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: '/examples', destination: '/gallery#examples', permanent: true },
      { source: '/background-library', destination: '/gallery#backgrounds', permanent: true },
      // the snow globe launched as the 2026 Trailhead Rewind
      { source: '/snowglobe', destination: '/rewind', permanent: true },
    ];
  },
};

export default nextConfig;
