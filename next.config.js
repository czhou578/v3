/** @type {import('next').NextConfig} */
const isProd = process.env.NODE_ENV === "production";

const nextConfig = {
  output: "export",
  reactStrictMode: true,
  assetPrefix: isProd ? "/v3" : "",
  env: {
    // Inlined at build time so the exported HTML and the first browser render
    // agree on the footer's copyright year; see components/Footer.tsx.
    NEXT_PUBLIC_BUILD_YEAR: String(new Date().getFullYear()),
  },
  eslint: {
    // CI runs `npm run lint` as its own step, so the build does not repeat it.
    ignoreDuringBuilds: true,
  },
  images: {
    // Static export cannot use the on-demand optimizer, so images are
    // pre-resized by scripts/optimize-images.mjs and resolved by this loader.
    loader: "custom",
    loaderFile: "./lib/imageLoader.ts",
    // Must match WIDTHS in scripts/optimize-images.mjs and lib/imageLoader.ts.
    deviceSizes: [640, 960, 1280, 1600],
    imageSizes: [128, 256, 400],
  },
};

const withBundleAnalyzer = require("@next/bundle-analyzer")({
  enabled: process.env.ANALYZE === "true",
});

module.exports = withBundleAnalyzer(nextConfig);

import("@opennextjs/cloudflare").then((m) => m.initOpenNextCloudflareForDev());
