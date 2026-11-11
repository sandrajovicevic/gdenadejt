import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";
const allowIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";

// ---------------------------------------------------------------- Content Security Policy
// All pages are static, so a per-request nonce is not possible: Next's inline bootstrap scripts
// (and JSON-LD) need 'unsafe-inline', as the Next docs describe for apps without nonces.
// React's dev mode additionally needs 'unsafe-eval'.
const MAP_TILES = "https://tiles.openfreemap.org"; // style, tiles, glyphs, sprites

const scriptSrc = `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`;
const workerSrc = "worker-src 'self' blob:"; // MapLibre worker: /maplibre/*.mjs, with a blob: fallback

// Part 1, ENFORCED: everything that only involves our own origin. Verified locally against the built site.
const cspEnforced = [
  scriptSrc,
  workerSrc,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
];

// Part 2, the full policy including the one third-party host (map tiles).
// REPORT-ONLY until it has been checked on the live site, where the map tiles actually load:
// open the site, open the browser console, and look for "Content Security Policy" messages.
// When there are none, set CSP_ENFORCE_FULL=true (build-time env var) to enforce it.
const cspFull = [
  "default-src 'self'",
  scriptSrc,
  workerSrc,
  "child-src 'self' blob:",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'", // fonts are self-hosted (served from /_next/static/media)
  `img-src 'self' data: blob: ${MAP_TILES}`,
  `connect-src 'self' ${MAP_TILES}${isDev ? " ws: wss:" : ""}`,
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
];

const enforceFull = process.env.CSP_ENFORCE_FULL === "true";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  // The site uses none of these. Add geolocation=(self) here if a "near me" feature is ever built.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  ...(enforceFull
    ? [{ key: "Content-Security-Policy", value: cspFull.join("; ") }]
    : [
        { key: "Content-Security-Policy", value: cspEnforced.join("; ") },
        { key: "Content-Security-Policy-Report-Only", value: cspFull.join("; ") },
      ]),
  // Belt and braces with robots.txt and the page-level noindex while the site is a preview.
  ...(allowIndexing ? [] : [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // The root layout lives under /[lang], so Next cannot build a 404 from layout + not-found; global-not-found is the supported way.
  experimental: { globalNotFound: true },
  async redirects() {
    return [{ source: "/", destination: "/sr", permanent: false }];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
