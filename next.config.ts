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

// Sent on every response. The policy leaves scripts and styles open because a nonce-based
// script policy would make every page dynamic and lose the static, cached public site.
// It still blocks framing, plugins, base-tag injection and forms posting to other sites.
export const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value:
      "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'",
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Hides the Next.js "N" dev indicator in the corner during `next dev`.
  devIndicators: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  images: {
    remotePatterns: supabaseImagePatterns(),
    dangerouslyAllowLocalIP: usesLocalSupabase,
  },
  experimental: {
    // Dashboard uploads go through server actions. Videos are capped at 50 MB by the bucket,
    // so leave room for the form fields and multipart overhead.
    serverActions: { bodySizeLimit: "55mb" },
    // The dashboard proxy buffers request bodies and cuts them at 10 MB by default, which breaks
    // a video upload with "Unexpected end of form". Keep this equal to the limit above.
    proxyClientMaxBodySize: "55mb",
    // The stylesheet is small (Tailwind), so inline it. That removes the render-blocking
    // CSS request, which is the slowest step before first paint on a phone connection.
    inlineCss: true,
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
