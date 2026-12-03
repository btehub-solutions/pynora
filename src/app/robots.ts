import type { MetadataRoute } from "next";
import site from "../../.figma/make/site.json";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: site.robots.index ? undefined : "/" } };
}
