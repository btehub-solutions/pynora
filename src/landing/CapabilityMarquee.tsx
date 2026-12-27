"use client";

import { useState } from "react";
import { Button } from "../components/ui";

const capabilities = [
  { title: "Knowledge base", kind: "book" },
  { title: "Private assistant", kind: "mic" },
  { title: "Chat & search API", kind: "terminal" },
  { title: "Evaluation", kind: "bulb" },
] as const;

function PixelIcon({ kind }: { kind: (typeof capabilities)[number]["kind"] }) {
  switch (kind) {
    case "book":
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="3" y="2" width="10" height="12" fill="#158ade" />
          <rect x="3" y="2" width="2" height="12" fill="#0d5ca0" />
          <rect x="4" y="12" width="9" height="1.5" fill="#f8f8f2" />
          <rect x="5" y="13" width="1.5" height="2" fill="#ff4f2a" />
          <path d="M7 5h3v1H8v4H7V5zm3 1h1v1h-1V6zm-2 1h2v1H8V7z" fill="#f8f8f2" />
        </svg>
      );
    case "mic":
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="5" y="2" width="6" height="7" fill="#abd4fa" />
          <rect x="6" y="3" width="4" height="5" fill="#158ade" />
          <path d="M7 4h2v1H8v2H7V4z" fill="#f8f8f2" />
          <path d="M4 6h1v4h6V6h1v5H4V6z" fill="#158ade" />
          <rect x="7" y="11" width="2" height="2" fill="#158ade" />
          <rect x="5" y="13" width="6" height="1.5" fill="#abd4fa" />
        </svg>
      );
    case "terminal":
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="2" y="3" width="12" height="10" fill="#1c2a52" />
          <rect x="2" y="3" width="12" height="2" fill="#2c4482" />
          <rect x="3" y="3.5" width="1" height="1" fill="#ff4f2a" />
          <rect x="5" y="3.5" width="1" height="1" fill="#ffad00" />
          <rect x="7" y="3.5" width="1" height="1" fill="#44ba82" />
          <path d="M4 7h1v1H4V7zm1 1h1v1H5V8zm-1 1h1v1H4V9z" fill="#f8f8f2" />
          <path d="M8 7h3v1H9v3H8V7zm3 1h1v1h-1V8zm-2 1h2v1H9V9z" fill="#f8f8f2" />
        </svg>
      );
    case "bulb":
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="5" y="2" width="6" height="7" fill="#ffad00" />
          <rect x="4" y="3" width="8" height="5" fill="#ff8100" />
          <rect x="5" y="3" width="6" height="5" fill="#ffd350" />
          <path d="M7 4h2v1H8v3H7V4zm2 1h1v1H9V5z" fill="#ff4f2a" />
          <rect x="6" y="9" width="4" height="2" fill="#158ade" />
          <rect x="6.5" y="11" width="3" height="2" fill="#abd4fa" />
        </svg>
      );
  }
}

export default function CapabilityMarquee() {
  const [paused, setPaused] = useState(false);

  return (
    <div className="pynora-capability-marquee" data-paused={paused}>
      <Button
        className="pynora-marquee-toggle"
        variant="secondary"
        aria-controls="pynora-capability-track"
        aria-label={paused ? "Play capability marquee" : "Pause capability marquee"}
        onClick={() => setPaused((current) => !current)}
      >
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d={paused ? "M3 1v10l8-5Z" : "M3 2h2v8H3Zm4 0h2v8H7Z"} fill="currentColor" />
        </svg>
        {paused ? "Play" : "Pause"}
      </Button>
      <div className="pynora-marquee-window">
        <div className="pynora-marquee-track" id="pynora-capability-track">
          {[0, 1, 2].map((copy) => (
            <ul
              className="pynora-capabilities"
              key={copy}
              aria-label={copy === 0 ? "Pilot workspace components" : undefined}
              aria-hidden={copy !== 0 || undefined}
            >
              {capabilities.map(({ title, kind }) => (
                <li key={title}>
                  <PixelIcon kind={kind} />
                  <span>{title}</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}
