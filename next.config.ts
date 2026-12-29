import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  // Batch and profile photos are hosted on ImgBB (uploaded server-side
  // through POST /api/uploads/image), and admins/operators can also paste
  // manual image URLs (Google image thumbnails, stock photo CDNs, etc.).
  // Keep SmartImage's canOptimize list in sync with these patterns.
  // `search` is intentionally omitted so query params (?q=..., ?w=...) pass.
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "i.ibb.co", pathname: "/**" },
      { protocol: "https", hostname: "**.ibb.co", pathname: "/**" },
      { protocol: "https", hostname: "**.gstatic.com", pathname: "/**" },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      { protocol: "https", hostname: "images.pexels.com", pathname: "/**" },
      {
        protocol: "https",
        hostname: "upload.wikimedia.org",
        pathname: "/**",
      },
      { protocol: "https", hostname: "cdn.pixabay.com", pathname: "/**" },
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
