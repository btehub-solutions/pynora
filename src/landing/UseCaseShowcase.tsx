import { createElement, useId, useRef, useState } from "react";
import { Button } from "../components/ui";
import { pilotExample } from "./pilotExample";
import PilotEntry from "./PilotEntry";

const cases = [
  {
    id: "people",
    label: "People & policy",
    icon: "M3 5h7v2h11v13H3Zm4 6h10v2H7Zm0 4h7v2H7Z",
    source: "Staff handbook and travel policy.",
    check: "Open the cited policy before filing a claim.",
    question: pilotExample.question,
    detail: "Start with a question people already take to HR.",
  },
  {
    id: "operations",
    label: "Field operations",
    icon: "M4 3h16v4H4Zm2 6h12v11H6Zm3 3v5h2v-5Zm4 0v5h2v-5Z",
    source: "Site procedures and inspection checklists.",
    check: "Confirm the checklist applies to your site.",
    question: "Where is the checklist for our next site inspection?",
    detail: "Put the right procedure within reach of the team on site.",
  },
  {
    id: "purchasing",
    label: "Purchasing",
    icon: "M5 2h10v3h4v17H5Zm4 5v2h6V7Zm0 5v2h6v-2Zm0 5v2h4v-2Z",
    source: "Purchasing policy and approval matrix.",
    check: "Check the approval route against the current policy.",
    question: "Who needs to approve this purchase?",
    detail: "Help staff find the process before they raise an order.",
  },
  {
    id: "services",
    label: "Service desks",
    icon: "M3 5h18v12H11l-5 4v-4H3Zm4 4v2h10V9Zm0 4v2h6v-2Z",
    source: "Service guides and escalation rules.",
    check: "Use the cited guidance to route the request.",
    question: "Who handles a request my team can’t resolve?",
    detail: "Give frontline staff a clear place to find the next step.",
  },
] as const;

type Scenario = (typeof cases)[number];

function PrintArtwork({ scenario }: { scenario: Scenario["id"] }) {
  const pathId = useId();
  const paths = {
    people: "M-80 402C19 457 99 429 172 360S310 214 391 252s105 97 229 41",
    operations: "M-35 388 132 388 308 207h268M-35 412h182l181-181h248",
    purchasing: "M-34 472 287 186l217 50M63 480l256-228 205 48",
    services: "M-80 421h212l118-83h82l98-79h146M-80 443h231l126-81h86l86-79h127",
  };

  return (
    <svg
      className="pynora-case-art"
      viewBox="0 0 500 440"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <path id={pathId} d={paths[scenario]} />
      </defs>
      <g className="pynora-case-art-rules">
        {Array.from({ length: 19 }, (_, index) => (
          <use
            key={index}
            href={`#${pathId}`}
            y={index * 7 - 37}
            opacity={index % 5 === 0 ? 0.86 : 0.4}
          />
        ))}
      </g>
      <path
        className="pynora-case-art-crop"
        d="M38 314v18h18m409-184v-18h-18M375 296l13-13 13 13-13 13Z"
      />
      <path
        className="pynora-case-art-marks"
        d="M382 290h12v12h-12ZM133 386h8v8h-8Zm298-152h7v7h-7ZM54 336h5v5h-5Z"
      />
    </svg>
  );
}

export default function UseCaseShowcase() {
  const [active, setActive] = useState(0);
  const tabList = useRef<HTMLDivElement>(null);
  const baseId = useId();
  const tabId = (id: string) => `${baseId}-${id}-tab`;
  const panelId = (id: string) => `${baseId}-${id}-panel`;

  return (
    <section
      className="pynora-body-section pynora-usecases"
      id="answer-quality"
      aria-labelledby="quality-title"
      tabIndex={-1}
    >
      <header className="pynora-usecases-head">
        <div>
          {createElement(
            "h2",
            { className: "pynora-section-heading", id: "quality-title" },
            "See Pynora at work.",
          )}
        </div>
        <PilotEntry className="button button-secondary pynora-usecases-link" />
      </header>

      <div className="pynora-usecases-frame">
        <div
          className="pynora-case-tabs"
          ref={tabList}
          role="tablist"
          aria-label="Pynora use cases"
          aria-orientation="vertical"
        >
          {cases.map((scenario, index) => (
            <Button
              className="pynora-case-tab"
              id={tabId(scenario.id)}
              role="tab"
              variant="ghost"
              key={scenario.id}
              aria-selected={active === index}
              aria-controls={panelId(scenario.id)}
              tabIndex={active === index ? 0 : -1}
              onClick={() => setActive(index)}
              onKeyDown={(event) => {
                if (event.altKey || event.ctrlKey || event.metaKey) return;
                let next: number;
                switch (event.key) {
                  case "ArrowUp":
                    next = (index + cases.length - 1) % cases.length;
                    break;
                  case "ArrowDown":
                    next = (index + 1) % cases.length;
                    break;
                  case "Home":
                    next = 0;
                    break;
                  case "End":
                    next = cases.length - 1;
                    break;
                  default:
                    return;
                }
                event.preventDefault();
                setActive(next);
                tabList.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
              }}
            >
              <span className="pynora-case-tab-mark">
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  fillRule="evenodd"
                  aria-hidden="true"
                  shapeRendering="crispEdges"
                >
                  <path d={scenario.icon} />
                </svg>
                <span aria-hidden="true">0{index + 1}</span>
              </span>
              <span className="pynora-case-tab-label">{scenario.label}</span>
            </Button>
          ))}
        </div>

        {cases.map((scenario, index) => (
          <div
            className="pynora-case-panel"
            id={panelId(scenario.id)}
            role="tabpanel"
            key={scenario.id}
            aria-labelledby={tabId(scenario.id)}
            hidden={active !== index}
            tabIndex={0}
          >
            <div className="pynora-case-poster" data-scenario={scenario.id}>
              <PrintArtwork scenario={scenario.id} />
              <div className="pynora-case-poster-top">
                <p className="pynora-section-kicker">EXAMPLE QUESTION</p>
                <span aria-hidden="true">
                  0{index + 1} / 0{cases.length}
                </span>
              </div>
              {createElement("h3", { className: "pynora-case-question" }, scenario.question)}
              <p className="pynora-case-poster-note">{scenario.detail}</p>
            </div>
            <div className="pynora-case-details">
              <article className="pynora-case-detail">
                <div>
                  <p className="pynora-section-kicker">SOURCE MATERIAL</p>
                  <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
                    <path
                      d="M3 11h10l3 3h13v14H3zm3 0V6h11l3 3h6v5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                    <path d="M7 20h9v3H7Z" fill="currentColor" />
                  </svg>
                </div>
                <p>{scenario.source}</p>
              </article>
              <article className="pynora-case-detail">
                <div>
                  <p className="pynora-section-kicker">WHAT TO VERIFY</p>
                  <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
                    <path
                      d="M6 3h14l6 6v20H6Zm13 0v7h7M10 19l4 4 8-9"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                  </svg>
                </div>
                <p>{scenario.check}</p>
              </article>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
