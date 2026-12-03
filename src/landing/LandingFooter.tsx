import { createElement } from "react";
import PynoraMark from "./PynoraMark";

const groups = [
  {
    label: "Explore",
    links: [
      ["The platform", "#pilot-features"],
      ["Workspace walkthrough", "#workflow"],
      ["Pynora at work", "#answer-quality"],
    ],
  },
  {
    label: "Build",
    links: [
      ["For developers", "#developers"],
      ["Request examples", "#pynora-api-example"],
    ],
  },
  {
    label: "Pynora",
    links: [
      ["Nigeria pilot", "#pilot"],
      ["Back to the top", "#top"],
    ],
  },
] as const;

export default function LandingFooter() {
  return (
    <footer className="pynora-footer">
      <nav className="pynora-footer-nav" aria-label="Footer navigation">
        {groups.map((group) => (
          <div key={group.label}>
            <p>{group.label}</p>
            <ul>
              {group.links.map(([label, href]) => (
                <li key={href}>{createElement("a", { href }, label)}</li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="pynora-footer-signature">
        <p>© Pynora</p>
        <PynoraMark monochrome />
        <div className="pynora-footer-meta">
          <p>Data infrastructure for African intelligence.</p>
        </div>
      </div>
      <div className="pynora-footer-bands" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>
    </footer>
  );
}
