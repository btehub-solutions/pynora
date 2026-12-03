"use client";

import Link from "next/link";
import { createElement, useEffect, useRef, useState } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { codeToHtml } from "shiki";
import { Button } from "../components/ui";
import PynoraMark from "../landing/PynoraMark";

const icons = {
  grid: "M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z",
  files: "M6 2h8l4 4v15H6zm7 0v5h5M9 12h6m-6 4h6",
  sliders: "M4 7h16M4 17h16M9 4v6m6 4v6",
  chat: "M3 4h18v13H11l-5 4v-4H3zm4 5h10m-10 4h7",
  check: "M3 3h18v18H3zm4 9 3 3 7-7",
  code: "m8 6-6 6 6 6m8-12 6 6-6 6M14 4l-4 16",
  chart: "M3 20h18M6 16v-4m6 4V8m6 8V4",
  users:
    "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4m-5-7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm2-4a4 4 0 0 1 0 8",
  shield: "M12 2 3 6v6c0 5 4 8 9 10 5-2 9-5 9-10V6zm-4 10 3 3 5-6",
  folder: "M3 6h7l2 2h9v12H3Z",
  arrow: "M4 12h15m-6-6 6 6-6 6",
  upload: "M12 16V3M7 8l5-5 5 5M4 15v6h16v-6",
  more: "M5 12h1m5 0h1m5 0h1",
  close: "m6 6 12 12M6 18 18 6",
  plus: "M12 5v14M5 12h14",
  key: "M15 9a5 5 0 1 1-10 0 5 5 0 0 1 10 0Zm-2 4 8 8m-3-3 2-2",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-5v5l3 2",
  send: "m3 3 18 9-18 9 3-9Zm3 9h15",
  info: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 11v6m0-10v1",
} as const;

export function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg className="pd-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d={icons[name]}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Brand() {
  return (
    <Link href="/" className="pd-brand" aria-label="Pynora home">
      <PynoraMark />
      <span className="pd-brand-text">Pynora</span>
    </Link>
  );
}

export function Heading({
  level = 2,
  id,
  children,
}: {
  level?: 1 | 2 | 3;
  id?: string;
  children: ReactNode;
}) {
  return createElement(`h${level}`, { id, className: `pd-h${level}` }, children);
}

export function PageIntro({
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <header className="pd-intro">
      <div>
        <Heading level={1}>{title}</Heading>
        <p className="pd-intro-copy">{description}</p>
      </div>
      {actions && <div className="pd-actions">{actions}</div>}
    </header>
  );
}

export function Chip({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "blue" | "cyan" | "violet" | "green" | "amber" | "red";
}) {
  return (
    <span className="pd-chip" data-tone={tone}>
      {children}
    </span>
  );
}

export function ActionLink({
  href,
  children,
  primary = false,
}: {
  href: string;
  children: ReactNode;
  primary?: boolean;
}) {
  return (
    <Link
      className={`pd-action-link pynora-pixel-arrow ${primary ? "pd-action-primary" : ""}`}
      href={href}
    >
      {children}
    </Link>
  );
}

export function Notice({
  children,
  tone = "blue",
}: {
  children: ReactNode;
  tone?: "blue" | "amber" | "red" | "green";
}) {
  return (
    <div className="pd-notice" data-tone={tone} role={tone === "red" ? "alert" : undefined}>
      <Icon name="info" />
      <div>{children}</div>
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`pd-card ${className}`}>{children}</section>;
}

export function Meter({
  label,
  used,
  limit,
  unit = "",
  tone = "blue",
}: {
  label: string;
  used: number;
  limit: number;
  unit?: string;
  tone?: string;
}) {
  return (
    <div className="pd-meter" data-tone={tone}>
      <div>
        <span>{label}</span>
        <b>
          {used.toLocaleString("en-NG")} / {limit.toLocaleString("en-NG")}
          {unit && ` ${unit}`}
        </b>
      </div>
      <progress aria-label={label} value={Math.min(used, limit)} max={limit} />
    </div>
  );
}

export function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
}) {
  return (
    <label className="pd-control">
      {label}
      {createElement(
        "select",
        {
          value,
          onChange: (event: React.ChangeEvent<HTMLSelectElement>) => onChange(event.target.value),
        },
        options.map((option) => <option key={option}>{option}</option>),
      )}
    </label>
  );
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return createElement("input", props);
}

function resolveLanguage(label: string) {
  const lower = label.toLowerCase();
  if (lower.includes("javascript") || lower === "js") return "javascript";
  if (lower.includes("python") || lower === "py") return "python";
  if (lower.includes("curl") || lower.includes("bash") || lower.includes("shell")) return "bash";
  if (lower.includes("key")) return "text";
  return "json";
}

export function Code({ children, label = "JSON" }: { children: string; label?: string }) {
  const [html, setHtml] = useState<string>("");
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("dark");

  useEffect(() => {
    const sync = () => {
      setResolvedTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
    };
    sync();
    window.addEventListener("pynora-theme-change", sync);
    return () => window.removeEventListener("pynora-theme-change", sync);
  }, []);

  useEffect(() => {
    let active = true;
    const lang = resolveLanguage(label);
    if (lang === "text") {
      setHtml("");
      return;
    }
    void codeToHtml(children, {
      lang,
      theme: resolvedTheme === "light" ? "github-light" : "github-dark",
    })
      .then((rendered) => {
        if (active) setHtml(rendered);
      })
      .catch(() => {
        if (active) setHtml("");
      });
    return () => {
      active = false;
    };
  }, [children, label, resolvedTheme]);

  return (
    <div className="pd-code">
      <div className="pd-code-head">
        <span>{label}</span>
      </div>
      {html ? (
        <div
          className="pd-code-shiki"
          tabIndex={0}
          aria-label={label}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ) : (
        <pre tabIndex={0} aria-label={label}>
          <code>{children}</code>
        </pre>
      )}
    </div>
  );
}

export function Disclosure({
  trigger,
  title,
  children,
}: {
  trigger: string;
  title: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <Button variant="secondary" aria-haspopup="dialog" onClick={() => ref.current?.showModal()}>
        {trigger}
      </Button>
      <dialog ref={ref} className="pd-dialog" aria-label={title}>
        <Heading>{title}</Heading>
        {children}
        <Button variant="secondary" onClick={() => ref.current?.close()}>
          Close
        </Button>
      </dialog>
    </>
  );
}
