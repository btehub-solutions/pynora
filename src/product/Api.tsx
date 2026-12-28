"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button, Field } from "../components/ui";
import { API_ORIGIN, ApiError } from "../lib/api";
import { getAuthToken } from "../lib/auth";
import { question, usePreview } from "./preview";
import { Card, Chip, Code, Heading, Notice, PageIntro } from "./ui";

type EndpointId = "chat" | "chat/stream" | "search";

const endpoints: { id: EndpointId; label: string }[] = [
  { id: "chat", label: "Chat" },
  { id: "chat/stream", label: "Stream (SSE)" },
  { id: "search", label: "Search" },
];

const languages = ["cURL", "JavaScript", "Python"] as const;

const errorCodes = [
  [400, "Invalid request payload"],
  [401, "Missing, invalid, or revoked x-api-key"],
  [403, "Access denied"],
  [404, "Workspace or resource not found"],
  [413, "Payload too large"],
  [423, "Workspace is paused"],
  [429, "Rate limit or quota reached"],
  [500, "Internal error"],
  [503, "Model provider unavailable"],
] as const;

const workspacePath = "/api/v1/workspaces";

const endpointSchemas: Record<
  EndpointId,
  { request: string; response: string; notes: string }
> = {
  chat: {
    notes: "Sends a question against indexed workspace sources and returns plain-text answer + citations.",
    request: JSON.stringify({ question: "Summarize the uploaded workspace documents." }, null, 2),
    response: JSON.stringify(
      {
        workspace_id: "ws-...",
        answer: "Plain-text answer grounded in your workspace sources...",
        supported: true,
        model: "nvidia/nemotron-3.5-lightning:free",
        citations: [
          {
            source_id: "src-...",
            source_name: "company-handbook.pdf",
            page: 4,
            excerpt: "Relevant excerpt from the source document...",
          },
        ],
      },
      null,
      2,
    ),
  },
  "chat/stream": {
    notes: "Server-Sent Events (text/event-stream). Emits meta, delta, and done JSON frames.",
    request: JSON.stringify({ question: "Summarize the uploaded workspace documents." }, null, 2),
    response: [
      'data: {"type":"meta","supported":true,"citations":[...]}',
      'data: {"type":"delta","text":"Plain-text ","model":"..."}',
      'data: {"type":"done","answer":"Full cleaned plain-text answer","model":"..."}',
    ].join("\n"),
  },
  search: {
    notes: "Retrieves ranked source excerpts without invoking the LLM.",
    request: JSON.stringify({ query: "What is our onboarding policy?", limit: 5 }, null, 2),
    response: JSON.stringify(
      {
        workspace_id: "ws-...",
        results: [
          {
            source_id: "src-...",
            source_name: "company-handbook.pdf",
            page: 12,
            excerpt: "New hires report at 9:00 am on Day 1...",
          },
        ],
      },
      null,
      2,
    ),
  },
};

function codeExample(
  endpoint: EndpointId,
  language: (typeof languages)[number],
  workspaceId: string,
) {
  const body =
    endpoint === "search" ? { query: question, limit: 5 } : { question };
  const json = JSON.stringify(body);
  const url = `${API_ORIGIN}${workspacePath}/${workspaceId}/${endpoint}`;

  if (language === "JavaScript") {
    if (endpoint === "chat/stream") {
      return `// Server-side JavaScript (SSE streaming)\nconst response = await fetch("${url}", {\n  method: "POST",\n  headers: {\n    "x-api-key": process.env.PYNORA_API_KEY,\n    "Content-Type": "application/json",\n  },\n  body: JSON.stringify(${json}),\n});\nif (!response.ok) throw new Error(\`Pynora: \${response.status}\`);\n\nconst reader = response.body.getReader();\nconst decoder = new TextDecoder();\nwhile (true) {\n  const { value, done } = await reader.read();\n  if (done) break;\n  console.log(decoder.decode(value));\n}`;
    }
    return `// Server-side JavaScript\nconst response = await fetch("${url}", {\n  method: "POST",\n  headers: {\n    "x-api-key": process.env.PYNORA_API_KEY,\n    "Content-Type": "application/json",\n  },\n  body: JSON.stringify(${json}),\n});\nif (!response.ok) throw new Error(\`Pynora: \${response.status}\`);\nconsole.log(await response.json());`;
  }

  if (language === "Python") {
    if (endpoint === "chat/stream") {
      return `import json\nimport os\nimport requests\n\nwith requests.post(\n    "${url}",\n    headers={"x-api-key": os.environ["PYNORA_API_KEY"]},\n    json=json.loads('${json}'),\n    stream=True,\n    timeout=30,\n) as response:\n    response.raise_for_status()\n    for line in response.iter_lines(decode_unicode=True):\n        if line:\n            print(line)`;
    }
    return `import json\nimport os\nimport requests\n\nresponse = requests.post(\n    "${url}",\n    headers={"x-api-key": os.environ["PYNORA_API_KEY"]},\n    json=json.loads('${json}'),\n    timeout=30,\n)\nresponse.raise_for_status()\nprint(response.json())`;
  }

  const streamFlag = endpoint === "chat/stream" ? " -N" : "";
  return `curl --fail-with-body${streamFlag} -X POST \\\n  "${url}" \\\n  -H "x-api-key: $PYNORA_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  --data '${json}'`;
}

export default function Api() {
  const { workspace, createKey, deleteKey, sendChat, searchWorkspace } = usePreview();
  const [endpoint, setEndpoint] = useState<EndpointId>("chat");
  const [language, setLanguage] = useState<(typeof languages)[number]>("cURL");
  const [testQuery, setTestQuery] = useState("Summarize the uploaded workspace documents.");
  const [testApiKey, setTestApiKey] = useState("");
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<{ status: number; body: object }>();
  const [feedback, setFeedback] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [shownKey, setShownKey] = useState("");
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reveal = useRef<HTMLDialogElement>(null);
  const snippet = codeExample(endpoint, language, workspace.id);
  const envSnippet = `PYNORA_API_ORIGIN=${API_ORIGIN}\nPYNORA_WORKSPACE_ID=${workspace.id}\nPYNORA_API_KEY=pn_live_your_key_here`;
  const schema = endpointSchemas[endpoint];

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

  async function copy(text: string, success: string, id: string) {
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (!copied) {
      try {
        const el = document.createElement("textarea");
        el.value = text;
        el.setAttribute("readonly", "");
        el.style.position = "fixed";
        el.style.opacity = "0";
        document.body.appendChild(el);
        el.select();
        copied = document.execCommand("copy");
        document.body.removeChild(el);
      } catch {
        copied = false;
      }
    }
    if (copied) {
      setFeedback(success);
      setCopiedId(id);
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopiedId(null), 2000);
    } else {
      setFeedback("Copy isn’t available here. Select the text and copy it manually.");
    }
  }

  async function run() {
    const queryText = testQuery.trim();
    if (!queryText || running) return;
    setRunning(true);
    try {
      const customKey = testApiKey.trim();
      if (customKey || endpoint === "chat/stream") {
        const token = getAuthToken();
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        if (customKey) {
          headers["x-api-key"] = customKey;
        } else if (token) {
          headers.Authorization = `Bearer ${token}`;
        }
        const payload =
          endpoint === "search"
            ? { query: queryText, limit: 5 }
            : { question: queryText };
        const res = await fetch(
          `${API_ORIGIN}${workspacePath}/${workspace.id}/${endpoint}`,
          { method: "POST", headers, body: JSON.stringify(payload) },
        );
        if (endpoint === "chat/stream" && res.ok) {
          const text = await res.text();
          setResult({ status: res.status, body: { stream_events: text.trim().split("\n\n") } });
        } else {
          const body = (await res.json().catch(() => ({}))) as object;
          setResult({ status: res.status, body });
        }
      } else {
        const body =
          endpoint === "chat"
            ? await sendChat(queryText)
            : await searchWorkspace(queryText);
        setResult({ status: 200, body });
      }
    } catch (err) {
      const status = err instanceof ApiError ? err.status : 500;
      setResult({
        status,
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
        description="Connect your application using workspace-scoped API keys, REST or SSE endpoints, and live testing."
      />
      <Card>
        <div className="pd-card-heading">
          <div>
            <Heading>Quickstart & connection details</Heading>
            <p>1. Create an API key below. 2. Add these values to your server environment. 3. Call any workspace endpoint.</p>
          </div>
          <Chip tone="green">x-api-key auth</Chip>
        </div>
        <div className="pd-grid">
          <div>
            <small className="pd-muted">Base URL</small>
            <p><code>{API_ORIGIN}</code></p>
            <Button
              className="pd-space-top"
              variant="ghost"
              onClick={() => void copy(API_ORIGIN, "Base URL copied.", "baseUrl")}
            >
              {copiedId === "baseUrl" ? "Copied!" : "Copy Base URL"}
            </Button>
          </div>
          <div>
            <small className="pd-muted">Workspace ID</small>
            <p><code>{workspace.id}</code></p>
            <Button
              className="pd-space-top"
              variant="ghost"
              onClick={() => void copy(workspace.id, "Workspace ID copied.", "workspaceId")}
            >
              {copiedId === "workspaceId" ? "Copied!" : "Copy Workspace ID"}
            </Button>
          </div>
        </div>
        <Code label=".env">{envSnippet}</Code>
        <Button
          className="pd-space-top"
          variant="secondary"
          onClick={() => void copy(envSnippet, ".env template copied.", "env")}
        >
          {copiedId === "env" ? "Copied!" : "Copy .env template"}
        </Button>
      </Card>
      <div className="pd-grid pd-api-grid">
        <Card>
          <div className="pd-card-heading">
            <div>
              <Heading>Request examples</Heading>
              <p>Authenticate server-side requests with your workspace x-api-key header.</p>
            </div>
            <Chip tone="violet">REST / SSE</Chip>
          </div>
          <div className="pd-actions pd-segment">
            {endpoints.map((item) => (
              <Button
                variant="ghost"
                key={item.id}
                aria-pressed={endpoint === item.id}
                onClick={() => {
                  setEndpoint(item.id);
                  setResult(undefined);
                }}
              >
                {item.label}
              </Button>
            ))}
          </div>
          <p className="pd-api-route">
            <b>POST</b>{" "}
            <code>
              {workspacePath}/{workspace.id}/{endpoint}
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
            onClick={() => void copy(snippet, "Example copied.", "example")}
          >
            {copiedId === "example" ? "Copied!" : "Copy example"}
          </Button>
        </Card>
        <Card>
          <div className="pd-card-heading">
            <div>
              <Heading>Try it</Heading>
              <p>Send a live request to your FastAPI backend and inspect the HTTP status.</p>
            </div>
            <Chip tone="green">Live API</Chip>
          </div>
          <div className="pd-form">
            <Field
              label={endpoint === "search" ? "Search query" : "Question"}
              value={testQuery}
              onChange={(e) => setTestQuery(e.target.value)}
            />
            <Field
              label="x-api-key (optional)"
              type="password"
              placeholder="Paste pn_live_... to test key auth, or leave blank for session"
              value={testApiKey}
              onChange={(e) => setTestApiKey(e.target.value)}
            />
          </div>
          <Button className="pd-space-top" disabled={running || !testQuery.trim()} onClick={() => void run()}>
            {running ? "Running..." : `Run ${endpoint} request`}
          </Button>
          <div className="pd-space-top" aria-live="polite">
            {result ? (
              <>
                <Chip tone={result.status >= 200 && result.status < 300 ? "green" : "red"}>
                  HTTP {result.status}
                </Chip>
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
            <Heading>Endpoint schema ({endpoint})</Heading>
            <p>{schema.notes}</p>
          </div>
          <Chip tone="violet">JSON</Chip>
        </div>
        <div className="pd-grid">
          <Code label="Request body">{schema.request}</Code>
          <Code label={endpoint === "chat/stream" ? "SSE events" : "200 OK response"}>
            {schema.response}
          </Code>
        </div>
      </Card>
      <Card>
        <div className="pd-card-heading">
          <div>
            <Heading>Workspace keys</Heading>
            <p>Keys are scoped to this workspace and verified via SHA-256 hash on every request.</p>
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
          <Button onClick={() => void copy(shownKey, "API key copied.", "key")}>
            {copiedId === "key" ? "Copied!" : "Copy key"}
          </Button>
          <Button variant="secondary" onClick={() => reveal.current?.close()}>
            Done
          </Button>
        </div>
        <p role="status">{feedback}</p>
      </dialog>
    </>
  );
}
