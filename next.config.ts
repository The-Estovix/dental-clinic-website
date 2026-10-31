import type { NextConfig } from "next";

// next/image only loads from hosts listed here. Uploaded files live in the public Supabase buckets.
function supabaseImagePatterns() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) return [];
  try {
    const { protocol, hostname, port } = new URL(url);
    return [
      {
        protocol: protocol.replace(":", "") as "http" | "https",
        hostname,
        port,
        pathname: "/storage/v1/object/public/**",
      },
    ];
  } catch {
    return [];
  }
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
// The local Supabase stack runs on a private address, which next/image refuses unless allowed.
const usesLocalSupabase = /^https?:\/\/(127\.0\.0\.1|localhost)(:|\/|$)/.test(
  supabaseUrl,
);

const nextConfig: NextConfig = {
  images: {
    remotePatterns: supabaseImagePatterns(),
    dangerouslyAllowLocalIP: usesLocalSupabase,
  },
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
