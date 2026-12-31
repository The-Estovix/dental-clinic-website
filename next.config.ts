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

// Public media may use CMS-configured HTTPS links; frames only use the supported embeds.
// Restrict executable resources without making every static page dynamic with a nonce.
export function contentSecurityPolicy(url: string, development = false) {
  const project = new Set<string>();
  try {
    const origin = new URL(url);
    if (
      origin.protocol === "https:" ||
      (origin.protocol === "http:" &&
        ["127.0.0.1", "localhost"].includes(origin.hostname))
    ) {
      project.add(origin.origin);
      project.add(origin.origin.replace(/^http/, "ws"));
      // Supabase supports a separate direct-storage hostname for large/resumable uploads.
      if (origin.hostname.endsWith(".supabase.co")) {
        project.add(
          origin.origin.replace(".supabase.co", ".storage.supabase.co"),
        );
      }
    }
  } catch {
    // An absent or malformed environment value cannot inject new CSP directives.
  }
  const sources = [...project];
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${development ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:",
    [
      "img-src 'self' https: data: blob:",
      ...sources.filter((s) => s.startsWith("http:")),
    ].join(" "),
    [
      "media-src 'self' https: blob:",
      ...sources.filter((s) => s.startsWith("http:")),
    ].join(" "),
    [
      "connect-src 'self'",
      ...sources,
      ...(development ? ["ws://localhost:*", "ws://127.0.0.1:*"] : []),
    ].join(" "),
    "frame-src https://www.youtube.com https://www.youtube-nocookie.com https://www.instagram.com",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
}

// Inline framework scripts/styles are still required by the static rendering strategy.
export const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: contentSecurityPolicy(
      supabaseUrl,
      process.env.NODE_ENV === "development",
    ),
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
