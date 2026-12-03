import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export",
  distDir: "dist",
  trailingSlash: true,
  devIndicators: false,
  productionBrowserSourceMaps: process.env.FIGMA_PREVIEW_BUILD === "1",
};

export default config;
