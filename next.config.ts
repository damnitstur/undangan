import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow remote images from popular image hosting services
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "upload.wikimedia.org",
      },
      {
        protocol: "https",
        hostname: "**.googleusercontent.com",
      },
    ],
  },
  // Suppress warnings about missing React import in JSX (handled by tsconfig)
  reactStrictMode: true,
};

export default nextConfig;
