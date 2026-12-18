/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Pages visited in the browser are re-checked after 30 s (default 5 min),
    // so admin-panel changes show up quickly while browsing the site.
    staleTimes: {
      static: 30,
    },
  },
};

export default nextConfig;
