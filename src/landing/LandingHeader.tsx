"use client";

import Link from "next/link";
import { createElement, useEffect, useRef, useState } from "react";
import type { AnchorHTMLAttributes } from "react";
import { Button } from "../components/ui";
import PynoraMark from "./PynoraMark";

const navigation = [
  ["Platform", "/#pilot-features"],
  ["Private AI", "/#pilot-workspaces"],
  ["API", "/#developers"],
  ["Workspaces", "/#workflow"],
] as const;

function HeaderLink({ href = "", ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  if (href.startsWith("/")) {
    return <Link href={href} {...props} />;
  }
  return createElement("a", { href, ...props });
}

export default function LandingHeader({ homeAnchor = false }: { homeAnchor?: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [pilotOpen, setPilotOpen] = useState(false);
  const pilotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!pilotOpen) return;
    function onPointerDown(event: PointerEvent) {
      if (pilotRef.current && !pilotRef.current.contains(event.target as Node)) {
        setPilotOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setPilotOpen(false);
    }
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [pilotOpen]);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <header
      className="pynora-header"
      onKeyDown={(event) => {
        if (event.key === "Escape" && menuOpen) {
          setMenuOpen(false);
          event.currentTarget
            .querySelector<HTMLButtonElement>('[aria-controls="pynora-nav"]')
            ?.focus();
        }
      }}
    >
      <div className="pynora-header-grid">
        <HeaderLink
          className="pynora-brand"
          href={homeAnchor ? "#top" : "/"}
          onClick={() => {
            setMenuOpen(false);
            setPilotOpen(false);
          }}
          aria-label="Pynora home"
        >
          <PynoraMark />
          <span className="pynora-brand-text">Pynora</span>
        </HeaderLink>
        <HeaderLink
          className="pynora-mobile-cta"
          href="/contact/"
        >
          Get in touch
        </HeaderLink>
        <Button
          className="pynora-menu"
          variant="ghost"
          aria-expanded={menuOpen}
          aria-controls="pynora-nav"
          onClick={() => setMenuOpen((previous) => !previous)}
        >
          <span className="pynora-menu-grid" aria-hidden="true"></span>
          <span className="sr-only">{menuOpen ? "Close menu" : "Open menu"}</span>
        </Button>
        <nav
          className="pynora-nav"
          id="pynora-nav"
          aria-label="Main navigation"
          data-open={menuOpen}
        >
          {navigation.map(([label, href]) => (
            <HeaderLink
              className="pynora-nav-item pynora-mobile-arrow"
              key={href}
              href={homeAnchor ? href.slice(1) : href}
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </HeaderLink>
          ))}
          <HeaderLink
            className="pynora-nav-item pynora-header-guide pynora-mobile-arrow"
            href="/contact/"
            onClick={() => setMenuOpen(false)}
          >
            Get in touch
          </HeaderLink>
          <div className="pynora-pilot-dropdown" ref={pilotRef}>
            <Button
              className="pynora-nav-item pynora-header-pilot pynora-pixel-arrow"
              variant="ghost"
              aria-expanded={pilotOpen}
              aria-haspopup="menu"
              onClick={() => setPilotOpen((previous) => !previous)}
            >
              Explore the pilot
            </Button>
            {pilotOpen && (
              <div className="pynora-pilot-menu" role="menu" aria-label="Pilot and pricing">
                <Link
                  role="menuitem"
                  href="/workspace/"
                  className="pynora-pilot-menu-item"
                  onClick={() => {
                    setPilotOpen(false);
                    setMenuOpen(false);
                  }}
                >
                  <span className="pynora-menu-icon pynora-menu-icon-pilot" aria-hidden="true">
                    <PynoraMark />
                  </span>
                  <span>Pilot</span>
                </Link>
                <Link
                  role="menuitem"
                  href="/pricing/"
                  className="pynora-pilot-menu-item pynora-pilot-menu-divider"
                  onClick={() => {
                    setPilotOpen(false);
                    setMenuOpen(false);
                  }}
                >
                  <span className="pynora-menu-icon pynora-menu-icon-pricing" aria-hidden="true">
                    <svg viewBox="0 0 20 20" fill="none">
                      <rect
                        x="2"
                        y="4"
                        width="16"
                        height="12"
                        stroke="currentColor"
                        strokeWidth="1.6"
                      />
                      <path d="M2 8.5h16M5.5 12.5h4" stroke="currentColor" strokeWidth="1.6" />
                    </svg>
                  </span>
                  <span>Pricing</span>
                </Link>
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
