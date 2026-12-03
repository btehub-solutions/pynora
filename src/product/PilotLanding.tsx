"use client";

import Link from "next/link";
import { ActionLink, Brand, Card, Chip, Disclosure, Heading, Icon, Notice } from "./ui";

const pillars = [
  {
    number: "01",
    title: "Data",
    icon: "files",
    copy: "Start with your organisation’s documents and spreadsheets.",
  },
  {
    number: "02",
    title: "Private AI",
    icon: "chat",
    copy: "Get answers grounded in your sources, with a citation you can inspect.",
  },
  {
    number: "03",
    title: "API",
    icon: "code",
    copy: "Use workspace-scoped Chat and Search from your own server.",
  },
] as const;

export default function PilotLanding() {
  return (
    <div className="pd pd-pilot-site">
      <header className="pd-pilot-header">
        <Brand />
        <nav aria-label="Pilot navigation">
          <Link href="#how-it-works">How it works</Link>
          <Link href="/sign-in/">Sign in</Link>
          <ActionLink href="/workspace/" primary>
            Workspace preview
          </ActionLink>
        </nav>
      </header>
      <main className="pd-public-main">
        <section className="pd-public-hero">
          <div>
            <Chip tone="blue">NIGERIA · PHASE 1 PILOT</Chip>
            <Heading level={1}>Your data, turned into private AI.</Heading>
            <p>Data Infrastructure for African Intelligence.</p>
            <div className="pd-actions">
              <Disclosure trigger="Book a pilot" title="About the Nigeria pilot">
                <Notice>
                  Booking isn’t connected in this design preview. The Pynora team onboards pilot
                  organisations by call.
                </Notice>
                <ActionLink href="/workspace/" primary>
                  Open the workspace preview
                </ActionLink>
              </Disclosure>
              <ActionLink href="/workspace/playground/">Try the playground</ActionLink>
            </div>
          </div>
          <div className="pd-public-art" aria-hidden="true">
            <svg viewBox="0 0 300 230">
              <path d="M150 15 274 82v66l-124 67L26 148V82zm0 27 94 51v44l-94 51-94-51V93zm0 27 65 35v22l-65 35-65-35v-22zM26 82l124 67 124-67M150 149v66" />
              <path className="pd-orbit-core" d="m150 54 60 32-60 32-60-32Z" />
            </svg>
          </div>
        </section>
        <div className="pd-metrics">
          {pillars.map(({ number, title, icon, copy }) => (
            <Card key={number}>
              <div className="pd-card-heading">
                <span className="pd-metric-icon" data-tone={icon === "files" ? "cyan" : "violet"}>
                  <Icon name={icon} />
                </span>
              </div>
              <Heading>{title}</Heading>
              <p className="pd-muted">{copy}</p>
            </Card>
          ))}
        </div>
        <section id="how-it-works" className="pd-public-how">
          <Heading>How it works</Heading>
          <ol className="pd-public-steps">
            <li>
              <b>Bring your sources</b>
              <p>Choose one workflow and documents your organisation has the right to use.</p>
            </li>
            <li>
              <b>Test the assistant</b>
              <p>Check answers, citations, and refusals before go-live.</p>
            </li>
            <li>
              <b>Connect your API</b>
              <p>Use a workspace key from your server for Chat or Search.</p>
            </li>
          </ol>
          <ActionLink href="/workspace/" primary>
            See the Phase 1 preview
          </ActionLink>
        </section>
      </main>
      <footer className="pd-public-footer">
        <Link href="/">Pynora home</Link>
        <Link href="/legal/terms/">Terms</Link>
        <Link href="/legal/privacy/">Privacy</Link>
        <Link href="/legal/acceptable-use/">Acceptable use</Link>
        <Link href="/legal/dpa/">DPA</Link>
      </footer>
    </div>
  );
}
