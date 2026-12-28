import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/pricing/", "/pilot/", "/contact/", "/legal/", "/llms.txt"],
        disallow: ["/workspace/", "/auth/", "/sign-in/", "/sign-up/"],
      },
      {
        userAgent: ["GPTBot", "OAI-SearchBot", "ClaudeBot", "PerplexityBot", "Google-Extended"],
        allow: ["/", "/pricing/", "/pilot/", "/contact/", "/legal/", "/llms.txt"],
        disallow: ["/workspace/", "/auth/", "/sign-in/", "/sign-up/"],
      },
    ],
    sitemap: "https://pynoraai.vercel.app/sitemap.xml",
    host: "https://pynoraai.vercel.app",
  };
}
