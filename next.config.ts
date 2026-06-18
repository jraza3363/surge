import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    serverActions: {
      bodySizeLimit: "5mb",
    },
  },
  eslint: {
    // Warning: This allows production builds to successfully complete even if
    // your project has ESLint errors.
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        hostname: "avatars.githubusercontent.com",
      },
      {
        hostname: "dq5rn3wzuzija.cloudfront.net",
      },
      {
        hostname: "cache.undercovertourist.com",
      },
      {
        hostname: "avatar.vercel.sh",
      },
      {
        hostname: "images.unsplash.com",
      },
      {
        hostname: "ui-avatars.com",
      },
      {
        hostname: "img.clerk.com",
      },
    ],
  },
};

export default nextConfig;
