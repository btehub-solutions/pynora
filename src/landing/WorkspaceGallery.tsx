import { useRef, useState } from "react";
import { Button } from "../components/ui";
import { pilotExample } from "./pilotExample";
import PynoraMark from "./PynoraMark";

const stages = [
  {
    label: "Sources",
    indexTitle: "SOURCE LIBRARY",
    description: "Start with the files your team already trusts.",
    scene: "sources",
    lines:
      "M0 320h112l100-100h296l100 100h152M0 344h132l100-100h256l100 100h172M596 74h76v76m-92-92h108v108M26 96h116m-58-26v54",
  },
  {
    label: "Answer",
    indexTitle: "CITED ANSWER",
    description: "Ask a question and follow the citation.",
    scene: "answer",
    lines:
      "M0 158h98l42-42h335l49 50h236M0 365h102l48-49h360l54 55h196M660 50v71m-34-36h68M54 250h38m-19-19v38",
  },
  {
    label: "Evidence",
    indexTitle: "ORIGINAL PASSAGE",
    description: "Check the original passage for yourself.",
    scene: "citation",
    lines:
      "M-32 436 362 42h218l180 180M-6 456 388 62h179l193 193M32 456 412 76h138l210 210M60 456 432 84h105l223 223M640 352h64v64",
  },
] as const;

const files = [{ name: pilotExample.document, type: "PDF" }, ...pilotExample.relatedFiles];

const citationIndex = stages.findIndex(({ scene }) => scene === "citation");

function WorkspacePlate({
  scene,
  onOpenCitation,
}: {
  scene: (typeof stages)[number]["scene"];
  onOpenCitation: () => void;
}) {
  if (scene === "sources") {
    return (
      <div className="pynora-evidence-sources">
        <div className="pynora-evidence-ledger">
          <p className="pynora-evidence-mast">
            <PynoraMark /> Operations workspace
          </p>
          <div className="pynora-evidence-ledger-body">
            <p className="pynora-evidence-label">SOURCE LIBRARY</p>
            <ul className="pynora-file-list">
              {files.map((file, index) => (
                <li key={file.name} data-traced={index === 0}>
                  <span className="pynora-evidence-file-number" aria-hidden="true">
                    0{index + 1}
                  </span>
                  <span>{file.name}</span>
                  <span className="pynora-evidence-file-type">{file.type}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <svg className="pynora-evidence-stamp" viewBox="0 0 120 140" aria-hidden="true" fill="none">
          <path
            className="pynora-stamp-rule"
            d="M2 48V31h17m82 0h17v17M2 105v17h17m82 0h17v-17M60 0v20M49 10h22M60 130v10M14 78H0m120 0h-14"
          />
          <path className="pynora-stamp-shadow" d="M20 60h24v6h57v46H20Z" />
          <path className="pynora-stamp-paper" d="M32 40h32l13 13v37H32Z" />
          <path className="pynora-stamp-fold" d="M64 40v13h13ZM39 58h25v3H39Zm0 8h19v3H39Z" />
          <path className="art-orange" d="M14 65h30l6 8h46v35H14Z" />
          <path className="art-amber" d="M14 73h82v10H14Z" />
          <path className="pynora-stamp-shadow" d="M26 91h25v5H26Zm54-65h8v8h-8Zm8-8h8v8h-8Z" />
        </svg>
      </div>
    );
  }

  if (scene === "answer") {
    return (
      <div className="pynora-evidence-exchange">
        <div className="pynora-evidence-question">
          <p className="pynora-evidence-label">QUESTION FROM YOUR TEAM</p>
          <p>{pilotExample.question}</p>
        </div>
        <div className="pynora-evidence-reply">
          <p className="pynora-evidence-label">ANSWER FROM YOUR SOURCES</p>
          <p>{pilotExample.answer}</p>
          <Button
            className="pynora-evidence-link pynora-pixel-arrow"
            variant="secondary"
            aria-controls="workspace-citation"
            onClick={onOpenCitation}
          >
            <span className="pynora-evidence-citation-number" aria-hidden="true">
              01
            </span>
            <span>
              <strong>Open the citation</strong>
              <small>
                {pilotExample.document} · p. {pilotExample.page}
              </small>
            </span>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="pynora-evidence-page">
      <div className="pynora-evidence-page-top">
        <div>
          <p className="pynora-evidence-label">SOURCE 01</p>
          <p className="pynora-evidence-document-title">{pilotExample.document}</p>
        </div>
        <p className="pynora-evidence-folio">
          <span>PAGE</span> {String(pilotExample.page).padStart(2, "0")}
        </p>
      </div>
      <p className="pynora-evidence-label">REIMBURSABLE COSTS</p>
      <blockquote>
        <mark>{pilotExample.citedSentence}</mark> {pilotExample.supportingSentence}
      </blockquote>
      <p className="pynora-evidence-page-foot">
        <span aria-hidden="true">■</span> Cited passage
      </p>
    </div>
  );
}

export default function WorkspaceGallery() {
  const [activeIndex, setActiveIndex] = useState(0);
  const viewport = useRef<HTMLDivElement>(null);
  const total = stages.length;

  function goTo(index: number) {
    const track = viewport.current;
    if (!track) return;
    const next = Math.max(0, Math.min(index, total - 1));
    track.scrollTo({ left: next * track.clientWidth });
  }

  function openCitation() {
    viewport.current?.focus({ preventScroll: true });
    goTo(citationIndex);
  }

  return (
    <div
      className="pynora-workbench"
      id="workflow"
      role="region"
      tabIndex={-1}
      aria-roledescription="carousel"
      aria-label="Evidence trail"
    >
      <div className="pynora-workbench-index">
        <p className="pynora-section-kicker">FOLLOW THE EVIDENCE</p>
        <div className="pynora-workbench-controls" role="group" aria-label="Workspace examples">
          {stages.map((stage, index) => (
            <Button
              className="pynora-workbench-step"
              variant="ghost"
              key={stage.scene}
              aria-pressed={activeIndex === index}
              aria-controls="workspace-example"
              onClick={() => goTo(index)}
            >
              <span className="pynora-step-index">0{index + 1}</span>
              <span>
                <strong>{stage.label}</strong>
                <small>{stage.description}</small>
              </span>
            </Button>
          ))}
        </div>
      </div>
      <div className="pynora-gallery-frame">
        <div
          className="pynora-gallery-viewport"
          id="workspace-example"
          ref={viewport}
          role="group"
          aria-label="Slides. Use the left and right arrows to browse."
          tabIndex={0}
          onScroll={(event) => {
            const { clientWidth, scrollLeft } = event.currentTarget;
            if (clientWidth) {
              setActiveIndex(
                Math.max(0, Math.min(Math.round(scrollLeft / clientWidth), total - 1)),
              );
            }
          }}
          onKeyDown={(event) => {
            if (event.altKey || event.ctrlKey || event.metaKey) return;
            const destinations: Record<string, number | undefined> = {
              ArrowLeft: activeIndex - 1,
              ArrowRight: activeIndex + 1,
              Home: 0,
              End: total - 1,
            };
            const index = destinations[event.key];
            if (index === undefined) return;
            event.preventDefault();
            goTo(index);
          }}
        >
          {stages.map((stage, index) => (
            <figure
              className="pynora-workbench-scene"
              key={stage.scene}
              id={`workspace-${stage.scene}`}
              data-scene={stage.scene}
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${total}: ${stage.label}`}
              aria-hidden={index !== activeIndex}
              inert={index !== activeIndex}
            >
              <svg
                className="pynora-workbench-art"
                viewBox="0 0 760 456"
                preserveAspectRatio="xMidYMid slice"
                aria-hidden="true"
              >
                <path
                  className="workbench-art-line"
                  d={stage.lines}
                  fill="none"
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  className="workbench-art-dot"
                  d="M36 335h5v5h-5ZM608 317h5v5h-5ZM658 83h5v5h-5ZM723 395h5v5h-5Z"
                />
              </svg>
              <WorkspacePlate scene={stage.scene} onOpenCitation={openCitation} />
            </figure>
          ))}
        </div>
        <div className="pynora-gallery-bar">
          <div className="pynora-gallery-progress">
            <span className="sr-only" role="status">
              Slide {activeIndex + 1} of {total}: {stages[activeIndex].label}
            </span>
          </div>
          <div className="pynora-gallery-arrows" role="group" aria-label="Slide controls">
            <Button
              className="pynora-gallery-arrow pynora-gallery-prev pynora-pixel-arrow"
              variant="ghost"
              aria-disabled={activeIndex === 0}
              aria-controls="workspace-example"
              onClick={() => goTo(activeIndex - 1)}
            >
              <span className="sr-only">Previous slide</span>
            </Button>
            <Button
              className="pynora-gallery-arrow pynora-pixel-arrow"
              variant="ghost"
              aria-disabled={activeIndex === total - 1}
              aria-controls="workspace-example"
              onClick={() => goTo(activeIndex + 1)}
            >
              <span className="sr-only">Next slide</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
