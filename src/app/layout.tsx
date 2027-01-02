import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import site from "../../.figma/make/site.json";
import "../index.css";
import "../pynora-theme.css";
import "../landing/landing.css";
import "../landing/sections.css";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";
import SmoothScroll from "@/components/SmoothScroll";
import PwaRegister from "@/components/PwaRegister";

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
      logo: `${SITE_URL}/icon.svg`,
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

export const viewport: Viewport = {
  themeColor: "#080809",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "Pynora",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black",
    title: "Pynora",
  },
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
        url: "/og-image.png",
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "Pynora · Private AI knowledge with cited answers",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
    images: ["/og-image.png"],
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
        <PwaRegister />
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
