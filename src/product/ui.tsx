"use client";

import Link from "next/link";
import { createElement, useEffect, useRef, useState } from "react";
import type { InputHTMLAttributes, ReactNode, SVGProps } from "react";
import {
  ArrowRight,
  ChartBarBigSharp,
  CheckboxOnSharp,
  Clock,
  Close,
  Code as CodeIcon,
  FilesSharp,
  FolderSharp,
  Grid2x22Sharp,
  InfoBoxSharp,
  Key,
  MessageTextSharp,
  MoreHorizontalSharp,
  Plus,
  Send,
  ShieldSharp,
  SlidersHorizontal,
  UploadSharp,
  UsersSharp,
} from "pixelarticons/react";
import { codeToHtml } from "shiki";
import { Button } from "../components/ui";
import PynoraMark from "../landing/PynoraMark";

const icons = {
  grid: Grid2x22Sharp,
  files: FilesSharp,
  sliders: SlidersHorizontal,
  chat: MessageTextSharp,
  check: CheckboxOnSharp,
  code: CodeIcon,
  chart: ChartBarBigSharp,
  users: UsersSharp,
  shield: ShieldSharp,
  folder: FolderSharp,
  arrow: ArrowRight,
  upload: UploadSharp,
  more: MoreHorizontalSharp,
  close: Close,
  plus: Plus,
  key: Key,
  clock: Clock,
  send: Send,
  info: InfoBoxSharp,
} as const satisfies Record<string, (props: SVGProps<SVGSVGElement>) => ReactNode>;

export function Icon({ name }: { name: keyof typeof icons }) {
  const PixelIcon = icons[name];
  return <PixelIcon className="pd-icon" shapeRendering="crispEdges" aria-hidden="true" />;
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
