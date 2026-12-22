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
  experimental: {
    globalNotFound: true,
  },
  images: {
    remotePatterns: [
      // Profile photos of the sign-in providers. No `new URL()` here: it would refuse GitHub's `?v=4`
      { protocol: 'https', hostname: 'lh3.googleusercontent.com', pathname: '/a/**' },
      { protocol: 'https', hostname: 'avatars.githubusercontent.com', pathname: '/u/**' },
      // Trailhead rank logos
      new URL('https://res.cloudinary.com/trailhead/image/upload/**'),
    ],
  },
  async redirects() {
    return [
      { source: '/examples', destination: '/gallery#banners', permanent: true },
      { source: '/background-library', destination: '/gallery#backgrounds', permanent: true },
      // the snow globe launched as the 2026 Trailhead Rewind
      { source: '/snowglobe', destination: '/rewind', permanent: true },
    ];
  },
};

export default nextConfig;
