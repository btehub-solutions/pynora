"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button, Field } from "../components/ui";
import { config, organisation, usePreview } from "./preview";
import {
  ActionLink,
  Card,
  Chip,
  Heading,
  Icon,
  Input,
  Meter,
  Notice,
  PageIntro,
  Select,
} from "./ui";

function Assistant() {
  const { workspace, update } = usePreview();
  const [draft, setDraft] = useState(workspace.assistant);
  const [message, setMessage] = useState("");
  const edit = (key: keyof typeof draft, value: string) =>
    setDraft((old) => ({ ...old, [key]: value }));
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.name.trim() || !draft.noAnswer.trim()) return;
    update((item) => ({
      ...item,
      assistant: draft,
      versions: item.versions + 1,
      evaluation: "Not run",
      status: item.status === "Live" ? "Draft" : item.status,
      activity: [`Assistant settings saved · version ${item.versions + 1}`, ...item.activity],
    }));
    setMessage("Settings saved for this session. Re-run evaluation before go-live.");
  }
  return (
    <>
      <PageIntro
        eyebrow="WORKSPACE / ASSISTANT"
        title="Assistant settings"
        description="Set how the assistant responds without changing its safety layer."
        actions={<ActionLink href="/workspace/playground/">Open playground</ActionLink>}
      />
      <div className="pd-grid pd-overview-grid">
        <Card>
          <div className="pd-card-heading">
            <div>
              <Heading>Behaviour</Heading>
              <p>These settings apply to the selected workspace.</p>
            </div>
            <Chip tone="violet">v{workspace.versions}</Chip>
          </div>
          <form className="pd-form" onSubmit={save}>
            <Field
              label="Assistant name"
              value={draft.name}
              onChange={(event) => edit("name", event.target.value)}
              required
              maxLength={80}
            />
            <Field
              as="textarea"
              label="Instructions"
              value={draft.instructions}
              onChange={(event) => edit("instructions", event.target.value)}
              rows={4}
              maxLength={2000}
            />
            <div className="pd-form-two">
              <Select
                label="Tone"
                value={draft.tone}
                onChange={(value) => edit("tone", value)}
                options={["Professional", "Direct", "Friendly"]}
              />
              <Select
                label="Language preference"
                value={draft.language}
                onChange={(value) => edit("language", value)}
                options={["English", "Match the question"]}
              />
            </div>
            <Field
              label="Allowed topics"
              value={draft.topics}
              onChange={(event) => edit("topics", event.target.value)}
              maxLength={240}
            />
            <Field
              as="textarea"
              label="No-answer message"
              value={draft.noAnswer}
              onChange={(event) => edit("noAnswer", event.target.value)}
              rows={2}
              required
              maxLength={350}
            />
            <Button type="submit">Save preview settings</Button>
          </form>
          <p role="status" className="pd-feedback">
            {message}
          </p>
        </Card>
        <div className="pd-stack">
          <Card>
            <div className="pd-card-heading">
              <Heading>Safety layer</Heading>
              <Chip tone="cyan">Locked</Chip>
            </div>
            <Notice>
              Answers only from your data, always cites sources. If the sources don’t support an
              answer, the assistant declines.
            </Notice>
          </Card>
          <Card>
            <Heading>Version history</Heading>
            <ul className="pd-rows pd-activity">
              {workspace.activity
                .filter((item) => item.startsWith("Assistant settings saved"))
                .map((item, index) => (
                  <li key={`${index}-${item}`}>{item}</li>
                ))}
              <li>Version 1 · Initial settings</li>
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}

function Pii() {
  const { workspace, update } = usePreview();
  const [policy, setPolicy] = useState(workspace.policy);
  const [ack, setAck] = useState(false);
  const [message, setMessage] = useState("");
  return (
    <>
      <PageIntro
        eyebrow="WORKSPACE / DATA PROTECTION"
        title="PII policy"
        description="Choose how the workspace handles detected personal information before indexing."
        actions={<ActionLink href="/workspace/knowledge/">Knowledge base</ActionLink>}
      />
      <Card className="pd-narrow">
        <div className="pd-card-heading">
          <div>
            <Heading>Personal information</Heading>
            <p>Admin controls · changes are simulated.</p>
          </div>
          <Chip tone="cyan">Admin preview</Chip>
        </div>
        <fieldset className="pd-options">
          <legend className="sr-only">PII handling policy</legend>
          {(
            [
              [
                "Mask",
                "Replace detected values with typed tokens such as [PHONE] and [NAME]. Default.",
              ],
              [
                "Block file",
                "Stop a file from being indexed when personal information is detected.",
              ],
              ["Allow", "Do not mask detected values. Admin-only acknowledgement is required."],
            ] as const
          ).map(([value, description]) => (
            <label className="pd-option" key={value} data-selected={policy === value}>
              <Input
                type="radio"
                name="pii-policy"
                checked={policy === value}
                onChange={() => {
                  setPolicy(value);
                  setAck(false);
                  setMessage("");
                }}
              />
              <span>
                <b>{value}</b>
                <small>{description}</small>
              </span>
            </label>
          ))}
        </fieldset>
        {policy === "Allow" && (
          <>
            <Notice tone="amber">
              This policy can leave personal information in indexed content. Review your obligations
              before allowing it.
            </Notice>
            <label className="pd-checkbox">
              <Input
                type="checkbox"
                checked={ack}
                onChange={(event) => setAck(event.target.checked)}
              />{" "}
              I acknowledge the risks of allowing unmasked data
            </label>
          </>
        )}
        <Button
          className="pd-space-top"
          disabled={policy === "Allow" && !ack}
          onClick={() => {
            update((item) => ({
              ...item,
              policy,
              reviewed: true,
              evaluation: item.policy === policy ? item.evaluation : "Not run",
              status: item.policy !== policy && item.status === "Live" ? "Draft" : item.status,
              activity: [`PII policy reviewed in preview: ${policy}`, ...item.activity],
            }));
            setMessage("PII review recorded for this session.");
          }}
        >
          Save and mark reviewed
        </Button>
        <p className="pd-feedback" role="status">
          {message}
        </p>
      </Card>
    </>
  );
}

function Usage() {
  const { workspace } = usePreview();
  return (
    <>
      <PageIntro
        eyebrow="WORKSPACE / USAGE"
        title="Usage"
        description="Track your workspace’s queries, tokens, and indexed storage for the preview period."
      />
      {workspace.queries >= config.queries && (
        <Notice tone="red">
          Query quota reached. The workspace will decline further requests in this preview.
        </Notice>
      )}
      <div className="pd-grid pd-overview-grid">
        <Card>
          <Heading>Plan limits</Heading>
          <Meter label="Queries" used={workspace.queries} limit={config.queries} />
          <Meter
            label="Indexed storage"
            used={workspace.storage}
            limit={config.storageMB}
            unit="MB"
            tone="cyan"
          />
          <p className="pd-muted">Preview allocations, not live billing or prices.</p>
        </Card>
        <Card className="pd-metric">
          <span className="pd-metric-icon" data-tone="violet">
            <Icon name="chart" />
          </span>
          <p>Tokens recorded</p>
          <b>{workspace.tokens.toLocaleString("en-NG")}</b>
          <small>Preview period · metered separately</small>
        </Card>
      </div>
    </>
  );
}

function Members() {
  const { members, invite } = usePreview();
  const [role, setRole] = useState<"Admin" | "Member">("Member");
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const email = String(new FormData(form).get("email") ?? "")
      .trim()
      .toLowerCase();
    if (!email) return;
    const duplicate = members.some((member) => member.email === email);
    setError(duplicate);
    if (duplicate) {
      setMessage("This email is already on the organisation list.");
      return;
    }
    invite(email, role);
    form.reset();
    setMessage("Preview invitation added. No email was sent.");
  }
  return (
    <>
      <PageIntro
        eyebrow="ORGANISATION / MEMBERS"
        title="Organisation & members"
        description={`Access for ${organisation}.`}
      />
      <Card>
        <div className="pd-card-heading">
          <div>
            <Heading>Invite a member</Heading>
            <p>Use a fictional email address. Invitations aren’t sent in this preview.</p>
          </div>
          <Chip tone="blue">Admin preview</Chip>
        </div>
        <form className="pd-form-inline" onSubmit={submit}>
          <Field
            label="Email address"
            name="email"
            type="email"
            placeholder="name@lagostrust.example"
            required
            maxLength={255}
          />
          <Select
            label="Role"
            value={role}
            onChange={(value) => setRole(value === "Admin" ? "Admin" : "Member")}
            options={["Member", "Admin"]}
          />
          <Button type="submit">Add preview invitation</Button>
        </form>
        {message && <Notice tone={error ? "red" : "green"}>{message}</Notice>}
      </Card>
      <Card>
        <Heading>Members</Heading>
        <ul className="pd-rows pd-member-list">
          {members.map((member) => (
            <li key={member.email}>
              <span className="pd-avatar">
                {member.name
                  .split(" ")
                  .slice(0, 2)
                  .map((text) => text[0]?.toUpperCase())
                  .join("")}
              </span>
              <span>
                <b>{member.name}</b>
                <small>{member.email}</small>
              </span>
              <Chip tone={member.pending ? "amber" : "neutral"}>
                {member.role}
                {member.pending ? " · Pending" : ""}
              </Chip>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}

function WorkspaceList() {
  const { workspaces, choose } = usePreview();
  return (
    <>
      <PageIntro
        eyebrow="ORGANISATION / WORKSPACES"
        title="Workspaces"
        description="Open a sample workspace to explore draft, live, and paused states."
      />
      <div className="pd-metrics">
        {workspaces.map((item) => (
          <Card key={item.id} className="pd-workspace-card">
            <div className="pd-card-heading">
              <span className="pd-metric-icon" data-tone="cyan">
                <Icon name="folder" />
              </span>
              <Chip
                tone={
                  item.status === "Live" ? "green" : item.status === "Paused" ? "amber" : "neutral"
                }
              >
                {item.status}
              </Chip>
            </div>
            <Heading>{item.name}</Heading>
            <p className="pd-muted">
              {item.sources.length} {item.sources.length === 1 ? "source" : "sources"}
            </p>
            <Link href="/workspace/" className="pd-action-link" onClick={() => choose(item.id)}>
              Open workspace <Icon name="arrow" />
            </Link>
          </Card>
        ))}
      </div>
    </>
  );
}

export default function SecondaryScreens({
  screen,
}: {
  screen: "assistant" | "pii" | "usage" | "members" | "list";
}) {
  if (screen === "assistant") return <Assistant />;
  if (screen === "pii") return <Pii />;
  if (screen === "usage") return <Usage />;
  if (screen === "members") return <Members />;
  return <WorkspaceList />;
}
