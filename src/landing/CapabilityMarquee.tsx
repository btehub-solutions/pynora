import { useState } from "react";
import { Button } from "../components/ui";

const capabilities = [
  { title: "Knowledge base", path: "M3 10h18v10H3zm3 0V6l4-2h8v6m-9 5h6" },
  { title: "Private assistant", path: "M3 4h18v13h-9l-5 4v-4H3Zm4 5h10M7 12h7" },
  { title: "Chat & search API", path: "m8 6-6 6 6 6m8-12 6 6-6 6m-2-14-4 16" },
  { title: "Evaluation", path: "M6 3h8l4 4v14H6zm7 0v5h5M9 14l2 2 4-4" },
] as const;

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
              {capabilities.map(({ title, path }) => (
                <li key={title}>
                  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d={path} stroke="currentColor" strokeWidth="1.5" />
                  </svg>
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
