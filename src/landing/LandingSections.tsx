import { createElement, useState } from "react";
import { Button } from "../components/ui";
import { pilotExample } from "./pilotExample";
import PilotEntry from "./PilotEntry";
import PilotFeatureRail from "./PilotFeatureRail";
import UseCaseShowcase from "./UseCaseShowcase";
import WorkspaceGallery from "./WorkspaceGallery";

const endpoints = {
  chat: {
    label: "Chat",
    body: JSON.stringify({ message: pilotExample.question, stream: false }),
    description:
      "Chat is designed to return a grounded answer with citations when the sources support it.",
  },
  search: {
    label: "Search",
    body: '{"query":"approved work trip expenses","top_k":6,"filters":{}}',
    description:
      "Search returns relevant passages from the workspace, with personal data masked under the default policy.",
  },
};

type Endpoint = keyof typeof endpoints;

function SectionIntro({
  id,
  title,
  description,
}: {
  id: string;
  title: string;
  description: string;
}) {
  return (
    <header className="pynora-section-intro">
      <div>
        {createElement("h2", { className: "pynora-section-heading", id }, title)}
      </div>
      <p className="pynora-section-description">{description}</p>
    </header>
  );
}

function DeveloperExamples() {
  const [endpoint, setEndpoint] = useState<Endpoint>("chat");
  const [copyResult, setCopyResult] = useState<{ endpoint: Endpoint; message: string } | null>(
    null,
  );
  const example = endpoints[endpoint];
  const path = `/api/v1/workspaces/$PYNORA_WORKSPACE_ID/${endpoint}`;
  const command = [
    `curl --request POST "$PYNORA_API_ORIGIN${path}" \\`,
    '  -H "x-api-key: $PYNORA_API_KEY" \\',
    '  -H "Content-Type: application/json" \\',
    `  --data '${example.body}'`,
  ];
  const copyMessage = copyResult?.endpoint === endpoint ? copyResult.message : "";

  async function copyExample() {
    try {
      await navigator.clipboard.writeText(command.join("\n"));
      setCopyResult({ endpoint, message: "Example copied." });
    } catch {
      setCopyResult({
        endpoint,
        message: "Couldn’t copy automatically. Select the code to copy it.",
      });
    }
  }

  return (
    <section
      className="pynora-body-section pynora-dev-section"
      id="developers"
      aria-labelledby="developers-title"
      tabIndex={-1}
    >
      <SectionIntro
        id="developers-title"
        title="Bring your knowledge into your software."
        description="Preview the requests your server would send to a live workspace once provisioned. Ask for a cited answer or retrieve source passages for your own application."
      />
      <div className="pynora-api-layout">
        <div className="pynora-api-notes">
          <p className="pynora-section-kicker">TWO WAYS TO QUERY</p>
          <div className="pynora-api-switch" role="group" aria-label="Request type">
            {(Object.keys(endpoints) as Endpoint[]).map((key) => (
              <Button
                className="pynora-api-choice"
                variant="ghost"
                key={key}
                aria-pressed={endpoint === key}
                aria-controls="pynora-api-example"
                onClick={() => {
                  setEndpoint(key);
                  setCopyResult(null);
                }}
              >
                {endpoints[key].label}
              </Button>
            ))}
          </div>
          <p aria-live="polite">{example.description}</p>
          <p className="pynora-api-key-note">
            Use the HTTPS origin without a path. Keep workspace keys on your server, out of browser
            and mobile app code.
          </p>
        </div>
        <div className="pynora-terminal" id="pynora-api-example" tabIndex={-1}>
          <div className="pynora-terminal-head">
            <span>
              <b>POST</b> {`/api/v1/workspaces/{workspace_id}/${endpoint}`}
            </span>
            <Button className="pynora-copy" variant="ghost" onClick={copyExample}>
              {copyMessage === "Example copied." ? "Copied" : "Copy cURL"}
            </Button>
          </div>
          <pre tabIndex={0} aria-label={`${example.label} request example`}>
            <code>
              {command.map((line, index) => (
                <span key={index} className={index === 0 ? "pynora-code-request" : undefined}>
                  {line}
                  {index < command.length - 1 ? "\n" : ""}
                </span>
              ))}
            </code>
          </pre>
          <div className="pynora-terminal-foot">
            <span>ILLUSTRATIVE REQUEST · NOT CONNECTED</span>
            <span role="status">{copyMessage}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function LandingSections() {
  return (
    <>
      <PilotFeatureRail />
      <section
        className="pynora-body-section"
        id="platform"
        aria-labelledby="platform-title"
        tabIndex={-1}
      >
        <SectionIntro
          id="platform-title"
          title="See where an answer comes from."
          description="Follow an illustrative question from a workspace’s documents to a cited answer and the exact passage behind it."
        />
        <WorkspaceGallery />
      </section>

      <UseCaseShowcase />

      <DeveloperExamples />

      <section
        className="pynora-pilot-section"
        id="pilot"
        aria-labelledby="pilot-title"
        tabIndex={-1}
      >
        <svg
          className="pynora-pilot-decoration"
          viewBox="0 0 420 260"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M0 260 295 0M86 260 381 0M172 260 420 41M258 260 420 117M344 260l76-68"
            vectorEffect="non-scaling-stroke"
          />
          <path
            className="pynora-pilot-decoration-fill"
            d="M323 21h30v30h-30Zm-73 68h30v30h-30Zm113 9h30v30h-30Zm-75 69h30v30h-30Zm-75 68h30v25h-30Z"
          />
        </svg>
        <div>
          {createElement(
            "h2",
            { className: "pynora-section-heading", id: "pilot-title" },
            "Start with one question.",
          )}
          <p>
            Pick a recurring question and bring the files your team is authorised to use. The pilot
            is designed for hands-on onboarding by call and evaluation before go-live.
          </p>
        </div>
        <PilotEntry className="button button-primary pynora-pilot-action" />
      </section>
    </>
  );
}
