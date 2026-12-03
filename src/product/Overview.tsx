"use client";

import Link from "next/link";
import { Button } from "../components/ui";
import PynoraMark from "../landing/PynoraMark";
import { config, organisation, readiness, usePreview } from "./preview";
import { ActionLink, Card, Chip, Heading, Icon, Meter, Notice } from "./ui";

export default function Overview() {
  const { workspace, update } = usePreview();
  const steps = readiness(workspace);
  const complete = steps.filter((step) => step.ready).length;
  const ready = complete === steps.length;
  function setStatus(status: "Draft" | "Live" | "Paused") {
    update((item) => ({
      ...item,
      status,
      activity: [`Workspace set to ${status.toLowerCase()} in preview`, ...item.activity],
    }));
  }
  return (
    <>
      <section className="pd-overview-feature" aria-labelledby="pd-overview-title">
        <div className="pd-overview-content">
          <Heading level={1} id="pd-overview-title">
            Workspace overview
          </Heading>
          <div className="pd-row">
            <p>
              {organisation} · <strong>{workspace.name}</strong>
            </p>
            <Chip tone={workspace.status === "Live" ? "green" : "neutral"}>{workspace.status}</Chip>
          </div>
          <p>
            {workspace.status === "Paused"
              ? "This workspace is paused. Requests are not accepted."
              : workspace.status === "Live"
                ? "This workspace is live and accepting requests."
                : "Review your sources and evaluation before taking this workspace live."}
          </p>
          <div className="pd-actions">
            <ActionLink href="/workspace/knowledge/" primary>
              Add sources
            </ActionLink>
            <ActionLink href="/workspace/playground/">Open playground</ActionLink>
          </div>
        </div>
        <div className="pd-overview-art" aria-hidden="true">
          <svg
            className="pd-overview-rules"
            viewBox="0 0 370 240"
            preserveAspectRatio="xMidYMid slice"
          >
            <path
              d="M-30 88C72 88 137 42 175-18m215 113c-115 0-189 54-226 166M0 186h78l58-58h91l63-60h80M0 211h101l57-57h86l66-62h60M80 0v240m210 0V0"
              vectorEffect="non-scaling-stroke"
            />
            <path className="art-coral" stroke="none" d="m330 139 40 40-40 40-40-40z" />
            <path className="art-amber" stroke="none" d="M290 219h80v21h-80z" />
            <path className="art-orange" stroke="none" d="M80 186h5v5h-5zm207-120h5v5h-5z" />
          </svg>
          <span className="pd-overview-art-mark">
            <PynoraMark />
          </span>
        </div>
      </section>
      {workspace.queries >= config.queries && (
        <Notice tone="amber">Query quota reached for this preview workspace.</Notice>
      )}
      <div className="pd-metrics pd-overview-metrics">
        {[
          {
            label: "Sources ready",
            value: workspace.sources.filter((s) => s.status === "Ready").length,
            note: `of ${workspace.sources.length} sources`,
            icon: "files",
            tone: "cyan",
          },
          {
            label: "Queries used",
            value: workspace.queries.toLocaleString("en-NG"),
            note: `of ${config.queries.toLocaleString("en-NG")} this period`,
            icon: "chart",
            tone: "blue",
          },
          {
            label: "Evaluation",
            value: workspace.evaluation,
            note: "Go-live quality check",
            icon: "check",
            tone: "green",
          },
        ].map(({ label, value, note, icon, tone }) => (
          <Card key={label} className="pd-metric">
            <span className="pd-metric-icon" data-tone={tone}>
              <Icon name={icon as "files" | "chart" | "check"} />
            </span>
            <p>{label}</p>
            <b>{value}</b>
            <small>{note}</small>
          </Card>
        ))}
      </div>
      <div className="pd-grid pd-overview-grid pd-overview-pair">
        <Card>
          <div className="pd-card-heading">
            <div>
              <Heading>Go-live readiness</Heading>
              <p>Complete the checks to enable this workspace.</p>
            </div>
            <Chip tone={ready ? "green" : "blue"}>
              {complete} / {steps.length}
            </Chip>
          </div>
          <ul className="pd-rows">
            {steps.map((step) => (
              <li key={step.label}>
                <Link href={step.href}>
                  <span className="pd-step-dot" data-ready={step.ready}>
                    {step.ready && <Icon name="check" />}
                  </span>
                  <span>{step.label}</span>
                  <small>{step.ready ? "Complete" : "Review"}</small>
                  <Icon name="arrow" />
                </Link>
              </li>
            ))}
          </ul>
          <div className="pd-actions pd-card-foot">
            {workspace.status === "Live" ? (
              <Button variant="secondary" onClick={() => setStatus("Paused")}>
                Pause workspace
              </Button>
            ) : (
              <Button disabled={!ready} onClick={() => setStatus("Live")}>
                {workspace.status === "Paused" ? "Resume workspace" : "Go live"}
              </Button>
            )}
            {!ready && <small>Complete all four checks first.</small>}
          </div>
        </Card>
        <Card>
          <div className="pd-card-heading">
            <div>
              <Heading>Usage versus quota</Heading>
              <p>Current preview period</p>
            </div>
            <Icon name="chart" />
          </div>
          <Meter label="Queries" used={workspace.queries} limit={config.queries} />
          <Meter
            label="Storage"
            used={workspace.storage}
            limit={config.storageMB}
            unit="MB"
            tone="cyan"
          />
          <ActionLink href="/workspace/usage/">View usage</ActionLink>
        </Card>
      </div>
      <div className="pd-grid pd-overview-grid pd-overview-pair">
        <Card>
          <div className="pd-card-heading">
            <div>
              <Heading>Recent activity</Heading>
              <p>Events for this workspace.</p>
            </div>
            <Icon name="clock" />
          </div>
          <ul className="pd-rows pd-activity">
            {workspace.activity.slice(0, 5).map((event, index) => (
              <li key={`${index}-${event}`}>
                <Icon name="clock" />
                <span>{event}</span>
                <small>Preview</small>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <Heading>Quick actions</Heading>
          <div className="pd-quick">
            <ActionLink href="/workspace/evaluation/">Run an evaluation</ActionLink>
            <ActionLink href="/workspace/api/">Create an API key</ActionLink>
            <ActionLink href="/workspace/assistant/">Edit the assistant</ActionLink>
          </div>
        </Card>
      </div>
    </>
  );
}
