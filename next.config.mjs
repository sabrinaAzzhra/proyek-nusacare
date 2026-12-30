/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return {
      fallback: [
        {
          source: "/uploads/:folder/:filename",
          destination: "/api/uploads/:folder/:filename",
        },
      ],
    };
  },
};

export default nextConfig;
