import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Dashboard uploads go through server actions. Videos are capped at 50 MB by the bucket,
    // so leave room for the form fields and multipart overhead.
    serverActions: { bodySizeLimit: "55mb" },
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
