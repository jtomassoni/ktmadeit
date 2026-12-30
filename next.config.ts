import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    return [
      { source: "/shop/woodworking", destination: "/shop/cookies", permanent: true },
      { source: "/shipping", destination: "/delivery", permanent: true },
      {
        source: "/blog/measure-phone-ipad-wooden-recipe-stand",
        destination: "/blog",
        permanent: true,
      },
      {
        source: "/blog/category/woodworking",
        destination: "/blog",
        permanent: true,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
