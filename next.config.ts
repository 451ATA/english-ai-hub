import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
