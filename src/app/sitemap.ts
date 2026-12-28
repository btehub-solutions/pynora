import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const BASE_URL = "https://pynoraai.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const routes = [
    { path: "/", priority: 1.0, changeFrequency: "weekly" as const },
    { path: "/pricing/", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/pilot/", priority: 0.85, changeFrequency: "weekly" as const },
    { path: "/contact/", priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/legal/privacy/", priority: 0.4, changeFrequency: "monthly" as const },
    { path: "/legal/terms/", priority: 0.4, changeFrequency: "monthly" as const },
  ];

  return routes.map(({ path, priority, changeFrequency }) => ({
    url: `${BASE_URL}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  }));
}
