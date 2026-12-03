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

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const siteIcons = (site as { icons?: { icon?: string } }).icons;

export const metadata: Metadata = {
  title: site.title,
  description: site.description,
  ...(siteIcons?.icon ? { icons: { icon: siteIcons.icon } } : {}),
  robots: { index: site.robots.index, follow: site.robots.index },
  openGraph: { title: site.title, description: site.description, type: "website" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <body>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
