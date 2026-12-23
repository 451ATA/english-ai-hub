import type { NextConfig } from "next";

const dev = process.env.NODE_ENV !== "production";

/** What a page of this site may load. Anything from another address is stopped by the browser. */
const CONTENT_POLICY = [
  "default-src 'self'",
  // Next.js puts small scripts into the page itself. Its development mode also needs eval.
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self'${dev ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: CONTENT_POLICY },
  { key: "X-Content-Type-Options", value: "nosniff" },
  // For old browsers: another site cannot put this one into a frame.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  // The microphone is for the talk with the partner. The site needs nothing else.
  { key: "Permissions-Policy", value: "microphone=(self), camera=(), geolocation=(), payment=(), usb=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
  serverExternalPackages: ["tesseract.js", "unpdf"],
  // The photo reader opens these files by path, so the build cannot find them itself.
  outputFileTracingIncludes: {
    "/api/textbook/extract": [
      "./node_modules/@tesseract.js-data/eng/4.0.0_best_int/**",
      "./node_modules/tesseract.js/**",
      "./node_modules/tesseract.js-core/**",
    ],
  },
  // The local model only runs on your own computer. Keep its binaries out of hosted functions.
  outputFileTracingExcludes: {
    "/*": ["./node_modules/node-llama-cpp/**", "./node_modules/@node-llama-cpp/**"],
  },
  async redirects() {
    return [{ source: "/tools", destination: "/teacher", permanent: false }];
  },
};

export default nextConfig;
