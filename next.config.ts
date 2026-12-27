import type { NextConfig } from "next";

// Debug: Log environment to understand Vercel's context
console.log("VERCEL env:", process.env.VERCEL);
console.log("VERCEL_ENV:", process.env.VERCEL_ENV);
console.log("NOW_BUILDER:", process.env.NOW_BUILDER);

// Vercel sets multiple environment variables we can check
const isVercel = process.env.VERCEL === "1" || process.env.NOW_BUILDER === "1" || !!process.env.VERCEL_ENV;

console.log("Building for Vercel:", isVercel);

const config: NextConfig = {
  ...(isVercel ? {} : { output: "export", distDir: "dist" }),
  transpilePackages: ["shiki"],
  trailingSlash: true,
  devIndicators: false,
  productionBrowserSourceMaps: process.env.FIGMA_PREVIEW_BUILD === "1",
};

console.log("Next.js config:", JSON.stringify(config, null, 2));

export default config;
