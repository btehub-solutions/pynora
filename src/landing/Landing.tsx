"use client";

import Link from "next/link";
import { createElement } from "react";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { motion } from "motion/react";
import CapabilityMarquee from "./CapabilityMarquee";
import HeroArtwork from "./HeroArtwork";
import LandingFooter from "./LandingFooter";
import LandingHeader from "./LandingHeader";
import LandingSections from "./LandingSections";
import PilotEntry from "./PilotEntry";
import PynoraMark from "./PynoraMark";

function LandingHeading({
  level,
  className,
  id,
  children,
}: {
  level: 1 | 2;
  className: string;
  id?: string;
  children: ReactNode;
}) {
  return createElement(`h${level}`, { className, id }, children);
}

function LandingLink({ href = "", ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  if (href.startsWith("/")) {
    return <Link href={href} {...props} />;
  }
  return createElement("a", { href, ...props });
}

export default function Landing() {
  return (
    <div className="pynora" id="top">
      <LandingLink className="pynora-skip" href="#overview">
        Skip to content
      </LandingLink>
      <LandingHeader homeAnchor />

      <main className="pynora-main" id="overview" tabIndex={-1}>
        <section aria-labelledby="pynora-title">
          <div className="pynora-hero">
            <HeroArtwork />
            <motion.div
              className="pynora-hero-content"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="pynora-hero-mark" aria-hidden="true">
                <PynoraMark />
              </span>
              <LandingHeading level={1} className="pynora-display" id="pynora-title">
                Your data is for your people.
              </LandingHeading>
              <div className="pynora-hero-cta-wrap">
                <PilotEntry className="button button-secondary pynora-hero-cta" showMark />
                <span className="pynora-hero-badge">Pilot</span>
              </div>
              <LandingLink className="pynora-hero-secondary" href="#workflow">
                See how it works
              </LandingLink>
            </motion.div>
          </div>

          <CapabilityMarquee />
        </section>
        <LandingSections />
      </main>
      <LandingFooter />
    </div>
  );
}
