import type { NextConfig } from "next";

// Vercel sets multiple environment variables we can check
const isVercel = process.env.VERCEL === "1" || process.env.NOW_BUILDER === "1" || !!process.env.VERCEL_ENV;

const config: NextConfig = {
  ...(isVercel ? {} : { output: "export", distDir: "dist" }),
  trailingSlash: true,
  devIndicators: false,
  productionBrowserSourceMaps: process.env.FIGMA_PREVIEW_BUILD === "1",
};

export default config;
