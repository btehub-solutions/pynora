"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button, Field } from "../components/ui";
import { question, usePreview } from "./preview";
import { Card, Chip, Code, Heading, Notice, PageIntro } from "./ui";

const languages = ["cURL", "JavaScript", "Python"] as const;
const errorCodes = [
  [400, "Invalid request"],
  [401, "Missing or invalid key"],
  [403, "Access denied or workspace not live"],
  [404, "Resource not found"],
  [413, "Payload too large"],
  [429, "Rate limit or quota reached"],
  [500, "Internal error"],
  [503, "Provider unavailable"],
] as const;
const workspacePath = "/api/v1/workspaces";

function codeExample(endpoint: "chat" | "search", language: (typeof languages)[number]) {
  const body =
    endpoint === "chat"
      ? { question }
      : { query: question, limit: 5 };
  const json = JSON.stringify(body);
  if (language === "JavaScript")
    return `// Server-side JavaScript\nconst origin = process.env.PYNORA_API_ORIGIN;\nconst workspaceId = process.env.PYNORA_WORKSPACE_ID;\nconst response = await fetch(\n  \`\${origin}${workspacePath}/\${workspaceId}/${endpoint}\`,\n  {\n    method: "POST",\n    headers: {\n      "x-api-key": process.env.PYNORA_API_KEY,\n      "Content-Type": "application/json",\n    },\n    body: JSON.stringify(${json}),\n  },\n);\nif (!response.ok) throw new Error(\`Pynora: \${response.status}\`);\nconsole.log(await response.json());`;
  if (language === "Python")
    return `import json\nimport os\nimport requests\n\norigin = os.environ["PYNORA_API_ORIGIN"]\nworkspace_id = os.environ["PYNORA_WORKSPACE_ID"]\nresponse = requests.post(\n    f"{origin}${workspacePath}/{workspace_id}/${endpoint}",\n    headers={"x-api-key": os.environ["PYNORA_API_KEY"]},\n    json=json.loads('${json}'),\n    timeout=15,\n)\nresponse.raise_for_status()\nprint(response.json())`;
  return `curl --fail-with-body -X POST \\\n  "$PYNORA_API_ORIGIN${workspacePath}/$PYNORA_WORKSPACE_ID/${endpoint}" \\\n  -H "x-api-key: $PYNORA_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  --data '${json}'`;
}

export default function Api() {
  const { workspace, createKey, deleteKey, sendChat, searchWorkspace } = usePreview();
  const [endpoint, setEndpoint] = useState<"chat" | "search">("chat");
  const [language, setLanguage] = useState<(typeof languages)[number]>("cURL");
  const [testQuery, setTestQuery] = useState("Summarize the uploaded workspace documents.");
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<{ status: number; body: object }>();
  const [feedback, setFeedback] = useState("");
  const [shownKey, setShownKey] = useState("");
  const reveal = useRef<HTMLDialogElement>(null);
  const snippet = codeExample(endpoint, language);

  async function makeKey(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const label = String(new FormData(form).get("label") ?? "").trim();
    if (!label) return;
    try {
      const key = await createKey(label);
      setShownKey(key);
      setFeedback("");
      form.reset();
      reveal.current?.showModal();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Could not create key.");
    }
  }

  async function copy(text: string, success: string) {
    try {
      await navigator.clipboard.writeText(text);
      setFeedback(success);
    } catch {
      setFeedback("Copy isn’t available here. Select the text and copy it manually.");
    }
  }

  async function run() {
    if (!testQuery.trim() || running) return;
    setRunning(true);
    try {
      const body =
        endpoint === "chat"
          ? await sendChat(testQuery.trim())
          : await searchWorkspace(testQuery.trim());
      setResult({ status: 200, body });
    } catch (err) {
      setResult({
        status: 500,
        body: { error: err instanceof Error ? err.message : "Request failed" },
      });
    } finally {
      setRunning(false);
    }
  }

  return (
    <>
      <PageIntro
        title="API & developer docs"
        description="Workspace-scoped keys, server-side examples, and live FastAPI endpoint testing."
      />
      <div className="pd-grid pd-api-grid">
        <Card>
          <div className="pd-card-heading">
            <div>
              <Heading>Request examples</Heading>
              <p>Use the HTTPS origin supplied by Pynora, without a path.</p>
            </div>
            <Chip tone="violet">REST</Chip>
          </div>
          <div className="pd-actions pd-segment">
            {(["chat", "search"] as const).map((value) => (
              <Button
                variant="ghost"
                key={value}
                aria-pressed={endpoint === value}
                onClick={() => {
                  setEndpoint(value);
                  setResult(undefined);
                }}
              >
                {value === "chat" ? "Chat" : "Search"}
              </Button>
            ))}
          </div>
          <p className="pd-api-route">
            <b>POST</b>{" "}
            <code>
              {workspacePath}/{"{workspace_id}"}/{endpoint}
            </code>
          </p>
          <div className="pd-actions pd-segment" role="group" aria-label="Code language">
            {languages.map((value) => (
              <Button
                key={value}
                variant="ghost"
                aria-pressed={language === value}
                onClick={() => setLanguage(value)}
              >
                {value}
              </Button>
            ))}
          </div>
          <Code label={language}>{snippet}</Code>
          <Button
            className="pd-space-top"
            variant="secondary"
            onClick={() => copy(snippet, "Example copied.")}
          >
            Copy example
          </Button>
        </Card>
        <Card>
          <div className="pd-card-heading">
            <div>
              <Heading>Try it</Heading>
              <p>Send a live request to your FastAPI backend.</p>
            </div>
            <Chip tone="green">Live API</Chip>
          </div>
          <Field
            label={endpoint === "chat" ? "Question" : "Search query"}
            value={testQuery}
            onChange={(e) => setTestQuery(e.target.value)}
          />
          <Button className="pd-space-top" disabled={running || !testQuery.trim()} onClick={() => void run()}>
            {running ? "Running..." : `Run ${endpoint} request`}
          </Button>
          <div className="pd-space-top" aria-live="polite">
            {result ? (
              <>
                <Chip tone={result.status === 200 ? "green" : "red"}>HTTP {result.status}</Chip>
                <Code label="API response">{JSON.stringify(result.body, null, 2)}</Code>
              </>
            ) : (
              <p className="pd-muted">Run a request to inspect the live FastAPI response.</p>
            )}
          </div>
        </Card>
      </div>
      <Card>
        <div className="pd-card-heading">
          <div>
            <Heading>Workspace keys</Heading>
            <p>Keep actual workspace keys on your server. Preview keys cannot authenticate.</p>
          </div>
          <Chip tone="violet">{workspace.keys.length} keys</Chip>
        </div>
        <form className="pd-form-inline" onSubmit={makeKey}>
          <Field
            name="label"
            label="Key label"
            placeholder="Internal application"
            required
            maxLength={60}
          />
          <Button type="submit">Create API key</Button>
        </form>
        {workspace.keys.length ? (
          <ul className="pd-rows pd-key-list">
            {workspace.keys.map((key) => (
              <li key={key.id}>
                <div>
                  <b>{key.label}</b>
                  <small>{key.suffix}</small>
                </div>
                <Button variant="ghost" onClick={() => void deleteKey(key.id)}>
                  Revoke
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="pd-muted pd-space-top">
            No keys yet. Create an API key to reveal its one-time secret.
          </p>
        )}
      </Card>
      <Card>
        <Heading>Errors & rate limits</Heading>
        <p className="pd-muted">
          Limits can vary by plan. A rate-limited response includes a Retry-After header.
        </p>
        <ul className="pd-rows pd-errors">
          {errorCodes.map(([status, message]) => (
            <li key={status}>
              <code>{status}</code>
              <span>{message}</span>
            </li>
          ))}
        </ul>
      </Card>
      <p className="pd-feedback" role="status">
        {feedback}
      </p>
      <dialog
        ref={reveal}
        className="pd-dialog"
        aria-label="One-time API key"
        onClose={() => setShownKey("")}
      >
        <Heading>Copy your API key</Heading>
        <Notice tone="amber">Shown once. Store this key securely on your server.</Notice>
        <Code label="API key">{shownKey}</Code>
        <div className="pd-actions">
          <Button onClick={() => copy(shownKey, "API key copied.")}>Copy key</Button>
          <Button variant="secondary" onClick={() => reveal.current?.close()}>
            Done
          </Button>
        </div>
        <p role="status">{feedback}</p>
      </dialog>
    </>
  );
}
