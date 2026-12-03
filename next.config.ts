import type { NextConfig } from "next";

const isVercel = process.env.VERCEL === "1";

const config: NextConfig = {
  ...(isVercel ? {} : { output: "export", distDir: "dist" }),
  trailingSlash: true,
  devIndicators: false,
  productionBrowserSourceMaps: process.env.FIGMA_PREVIEW_BUILD === "1",
};

export default config;
