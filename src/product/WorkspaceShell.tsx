"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "../components/ui";
import { apiFetch } from "../lib/api";
import { clearAuthSession, getAuthToken, getAuthUser, type AuthUser } from "../lib/auth";
import PreviewProvider, { organisation, usePreview } from "./preview";
import { screens } from "./routes";
import { Brand, Chip, Icon } from "./ui";

function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { workspace, workspaces, choose } = usePreview();
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const switcherRef = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      router.replace("/sign-in/");
      return;
    }
    const cached = getAuthUser();
    if (cached) {
      setUser(cached);
      setAuthReady(true);
    }
    void apiFetch<AuthUser>("/auth/me")
      .then((me) => {
        setUser(me);
        setAuthReady(true);
      })
      .catch(() => {
        clearAuthSession();
        router.replace("/sign-in/");
      });
  }, [router]);

  async function signOut() {
    try {
      await apiFetch("/auth/logout", { method: "POST" });
    } catch {
      // clear local session regardless
    }
    clearAuthSession();
    router.replace("/sign-in/");
  }

  useEffect(() => {
    if (!switcherOpen) return;
    function onPointerDown(event: PointerEvent) {
      if (switcherRef.current && !switcherRef.current.contains(event.target as Node)) {
        setSwitcherOpen(false);
      }
    }
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [switcherOpen]);
  const active = (href: string) => pathname.replace(/\/$/, "") === href.replace(/\/$/, "");
  const label = screens.find(({ href }) => active(href))?.label ?? "Workspace";
  const links = (subset: (typeof screens)[number][]) =>
    subset.map((screen) => (
      <Link
        key={screen.id}
        className="pd-nav-link"
        href={screen.href}
        aria-current={active(screen.href) ? "page" : undefined}
        onClick={() => menu.current?.close()}
      >
        <Icon name={screen.icon} />
        <span>{screen.id === "overview" && subset.length === 4 ? "Overview" : screen.label}</span>
      </Link>
    ));

  if (!authReady) {
    return null;
  }

  const orgName = user?.organisation || organisation;
  const orgInitials = orgName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "PN";

  return (
    <div className="pd pd-shell">
      <Link className="pd-skip" href="#workspace-main">
        Skip to workspace content
      </Link>
      <aside className="pd-sidebar">
        <Brand />
        <div className="pd-workspace-switcher" ref={switcherRef}>
          <button
            type="button"
            className="pd-workspace-picker"
            aria-expanded={switcherOpen}
            aria-haspopup="menu"
            onClick={() => setSwitcherOpen((v) => !v)}
          >
            <span className="pd-avatar">{orgInitials}</span>
            <span>
              <b>{orgName}</b>
              <small>{workspace.name}</small>
            </span>
            <Icon name="more" />
          </button>
          {switcherOpen && (
            <div className="pd-workspace-menu" role="menu" aria-label="Switch workspace">
              {workspaces.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="menuitem"
                  className="pd-workspace-option"
                  aria-current={item.id === workspace.id ? "true" : undefined}
                  onClick={() => {
                    choose(item.id);
                    setSwitcherOpen(false);
                  }}
                >
                  <span>{item.name}</span>
                  <small>{item.status}</small>
                </button>
              ))}
            </div>
          )}
        </div>
        <p className="pd-eyebrow">WORKSPACE</p>
        <nav aria-label="Workspace navigation">{links(screens.slice(0, 8))}</nav>
        <div className="pd-sidebar-bottom">
          <Link href="/workspace/pii/" className="pd-nav-link">
            <Icon name="shield" /> PII policy
          </Link>
          <Link href="/legal/privacy/" className="pd-nav-link">
            <Icon name="info" /> Privacy & processing
          </Link>
          <button type="button" className="pd-nav-link pd-signout-btn" onClick={() => void signOut()}>
            <Icon name="arrow" /> Sign out
          </button>
        </div>
      </aside>
      <div className="pd-main-column">
        <header className="pd-topbar">
          <div className="pd-top-mobile">
            <Brand />
          </div>
          <div className="pd-crumb">
            <Link href="/workspace/list/">{organisation}</Link>
            <span>/</span>
            <b>{label}</b>
          </div>
          <div className="pd-top-actions">
            <Chip
              tone={
                workspace.status === "Live"
                  ? "green"
                  : workspace.status === "Paused"
                    ? "amber"
                    : "neutral"
              }
            >
              {workspace.status}
            </Chip>
          </div>
        </header>
        <main className="pd-main" id="workspace-main" tabIndex={-1}>
          {children}
        </main>
        <footer className="pd-shell-footer">
          <span>Data policy: Workspace files remain private to your organisation.</span>
          <Link href="/legal/privacy/">Processing locations: pending confirmation</Link>
        </footer>
      </div>
      <nav className="pd-mobile-nav" aria-label="Mobile workspace navigation">
        {links([screens[0], screens[1], screens[3], screens[5]])}
        <Button
          className="pd-nav-link"
          variant="ghost"
          aria-haspopup="dialog"
          onClick={() => {
            menu.current?.showModal();
            menu.current?.focus();
          }}
        >
          <Icon name="more" />
          <span>More</span>
        </Button>
      </nav>
      <dialog
        ref={menu}
        tabIndex={-1}
        className="pd-dialog pd-mobile-menu"
        aria-label="More workspace pages"
        onClick={(event) => {
          if (event.target === menu.current) menu.current?.close();
        }}
      >
        <div className="pd-mobile-menu-head">
          <div className="pd-mobile-ws-pill">
            <span className="pd-avatar" aria-hidden="true">
              {workspace.name.slice(0, 1).toUpperCase()}
            </span>
            {workspaces.length > 1 ? (
              <select
                aria-label="Switch workspace"
                className="pd-mobile-ws-select"
                value={workspace.id}
                onChange={(e) => {
                  choose(e.target.value);
                  menu.current?.close();
                }}
              >
                {workspaces.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            ) : (
              <span>{workspace.name}</span>
            )}
          </div>
          <button
            type="button"
            className="pd-mobile-menu-close"
            aria-label="Close menu"
            onClick={() => menu.current?.close()}
          >
            <Icon name="close" />
          </button>
        </div>
        <nav aria-label="All workspace pages">{links([...screens])}</nav>
        <div className="pd-mobile-menu-footer">
          <Link
            href="/legal/privacy/"
            className="pd-nav-link"
            onClick={() => menu.current?.close()}
          >
            <Icon name="info" /> Privacy & processing
          </Link>
          <button
            type="button"
            className="pd-nav-link pd-signout-btn"
            onClick={() => {
              menu.current?.close();
              void signOut();
            }}
          >
            <Icon name="arrow" /> Sign out
          </button>
        </div>
      </dialog>
    </div>
  );
}

export default function WorkspaceShell({ children }: { children: ReactNode }) {
  return (
    <PreviewProvider>
      <Shell>{children}</Shell>
    </PreviewProvider>
  );
}
