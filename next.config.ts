import type { NextConfig } from "next";

const DEFAULT_R2_PUBLIC_URL = "https://uleman.itstur.tech";

const getR2PublicUrl = () => {
  const url = process.env.R2_PUBLIC_URL || DEFAULT_R2_PUBLIC_URL;
  return url.replace(/\/$/, "");
};

// Extract hostname from R2_PUBLIC_URL to dynamically whitelist it for Next.js Image Optimization
const getR2Hostname = () => {
  const url = getR2PublicUrl();
  try {
    const parsed = new URL(url);
    return parsed.hostname;
  } catch (error) {
    console.warn("Invalid R2_PUBLIC_URL configured:", url);
    return "uleman.itstur.tech";
  }
};

const r2PublicUrl = getR2PublicUrl();
const r2Hostname = getR2Hostname();

const nextConfig: NextConfig = {
  output: "standalone",
  // Transpile radix-ui umbrella package untuk mencegah konflik dual React instance
  // saat SSR build dengan Turbopack. Ini memastikan shadcn `add` bisa langsung
  // menggunakan import from "radix-ui" tanpa perlu diubah manual.
  transpilePackages: ["radix-ui"],
  // Allow remote images from popular image hosting services and custom R2 storage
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
      ...(r2Hostname
        ? [
          {
            protocol: "https" as const,
            hostname: r2Hostname,
          },
        ]
        : []),
      ...(r2Hostname !== "uleman.itstur.tech"
        ? [
          {
            protocol: "https" as const,
            hostname: "uleman.itstur.tech",
          },
        ]
        : []),
      {
        protocol: "https",
        hostname: "**.instagram.com",
      },
      {
        protocol: "https",
        hostname: "instagram.com",
      },
      {
        protocol: "https",
        hostname: "vilarian.com",
      },
    ],
  },
  // Suppress warnings about missing React import in JSX (handled by tsconfig)
  reactStrictMode: true,
  allowedDevOrigins: ["192.168.1.5"],
  async rewrites() {
    return [
      {
        source: "/audio-proxy/:path*",
        destination: `${r2PublicUrl}/audio/:path*`,
      },
    ];
  },
};

export default nextConfig;
