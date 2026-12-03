import { createElement, useEffect, useState } from "react";
import { ArrowIcon } from "../components/ui";
import PilotArtwork from "./PilotArtwork";

const chapters = [
  {
    id: "pilot-workspaces",
    art: "library",
    label: "Private workspaces",
    title: "Your own private AI.",
    description:
      "A workspace brings together a knowledge base, a configurable assistant, a private API, and evaluation. The pilot is designed to mask personal information by default before indexing.",
    action: "See the workspace",
    href: "#workflow",
  },
  {
    id: "pilot-citations",
    art: "citation",
    label: "Answers with sources",
    title: "Get the answer. See the source.",
    description:
      "The assistant is designed to answer from your workspace sources and cite the relevant page or sheet. When the sources don’t support an answer, it should say so.",
    action: "Explore use cases",
    href: "#answer-quality",
  },
  {
    id: "pilot-evaluation",
    art: "evaluation",
    label: "Answer quality",
    title: "Put it to the test before rollout.",
    description:
      "Before go-live, the pilot calls for evaluating answer correctness, citations, and refusals on the questions your team needs to get right.",
    action: "See how the pilot works",
    href: "#pilot",
  },
  {
    id: "pilot-api",
    art: "api",
    label: "Chat and search API",
    title: "Build with what your team knows.",
    description:
      "Chat is designed to return cited answers; Search retrieves relevant source passages. Both use workspace-scoped keys from your server.",
    action: "See API examples",
    href: "#developers",
  },
] as const;

export default function PilotFeatureRail() {
  const [activeId, setActiveId] = useState<string>(chapters[0].id);

  useEffect(() => {
    const rows = chapters.map(({ id }) => document.getElementById(id));
    const header = document.querySelector(".pynora-header");
    let frame = 0;

    function updateIndex() {
      const readingLine = (header?.getBoundingClientRect().bottom ?? 0) + 24;
      let current: string = chapters[0].id;
      for (const row of rows) {
        if (row && row.getBoundingClientRect().top <= readingLine) current = row.id;
      }
      setActiveId(current);
      frame = 0;
    }

    function scheduleUpdate() {
      if (!frame) frame = window.requestAnimationFrame(updateIndex);
    }

    updateIndex();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, []);

  return (
    <section
      className="pynora-feature-rail"
      id="pilot-features"
      aria-labelledby="pilot-features-title"
      tabIndex={-1}
    >
      {createElement(
        "h2",
        { className: "sr-only", id: "pilot-features-title" },
        "Inside the Pynora pilot",
      )}
      <div className="pynora-feature-sidebar">
        <nav aria-label="Pilot features" className="pynora-feature-index">
          {chapters.map(({ id, label }) =>
            createElement(
              "a",
              { key: id, href: `#${id}`, "aria-current": activeId === id ? "location" : undefined },
              <span>{label}</span>,
              <ArrowIcon />,
            ),
          )}
        </nav>
      </div>
      <div className="pynora-feature-rows">
        {chapters.map((chapter) => (
          <article
            className="pynora-feature-row"
            id={chapter.id}
            key={chapter.id}
            aria-labelledby={`${chapter.id}-title`}
            tabIndex={-1}
          >
            <div className="pynora-feature-copy">
              {createElement("h3", { id: `${chapter.id}-title` }, chapter.title)}
              <p>{chapter.description}</p>
              {createElement(
                "a",
                {
                  href: chapter.href,
                  className: "button button-ghost pynora-pixel-arrow pynora-feature-action",
                },
                <span>{chapter.action}</span>,
                <ArrowIcon />,
              )}
            </div>
            <PilotArtwork variant={chapter.art} />
          </article>
        ))}
      </div>
    </section>
  );
}
