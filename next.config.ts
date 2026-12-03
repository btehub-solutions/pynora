import type { NextConfig } from "next";

const config: NextConfig = {
  output: process.env.VERCEL ? undefined : "export",
  distDir: process.env.VERCEL ? ".next" : "dist",
  trailingSlash: true,
  devIndicators: false,
  productionBrowserSourceMaps: process.env.FIGMA_PREVIEW_BUILD === "1",
};

export default config;
