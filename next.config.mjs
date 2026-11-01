/** @type {import('next').NextConfig} */
const nextConfig = {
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
