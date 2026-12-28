import type { Metadata } from "next";
import type { ReactNode } from "react";
import site from "../../.figma/make/site.json";
import "../index.css";
import "../pynora-theme.css";
import "../landing/landing.css";
import "../landing/sections.css";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";
import SmoothScroll from "@/components/SmoothScroll";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

const SITE_URL = "https://pynoraai.vercel.app";

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Pynora",
      url: SITE_URL,
      logo: `${SITE_URL}/pynora.svg`,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Pynora",
      description: site.description,
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "SoftwareApplication",
      name: "Pynora",
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Web",
      url: SITE_URL,
      description: site.description,
      featureList: [
        "Private document indexing with page-level citations",
        "PII masking and privacy controls",
        "Automated answer quality evaluation",
        "Workspace-scoped REST and SSE streaming API",
      ],
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: site.title,
    template: "%s · Pynora",
  },
  description: site.description,
  keywords: [
    "Pynora",
    "private AI knowledge base",
    "RAG API",
    "cited AI answers",
    "document Q&A API",
    "PII masking AI",
    "enterprise AI workspace",
  ],
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/pynora.svg", type: "image/svg+xml" },
      { url: "/favicon.png", type: "image/png" },
    ],
    apple: "/favicon.png",
  },
  robots: {
    index: site.robots.index,
    follow: site.robots.index,
    googleBot: {
      index: site.robots.index,
      follow: site.robots.index,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: site.title,
    description: site.description,
    url: SITE_URL,
    siteName: "Pynora",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/og-image.svg",
        width: 1200,
        height: 630,
        alt: "Pynora — Private AI knowledge with cited answers",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
    images: ["/og-image.svg"],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
