"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, warmUpApi } from "../lib/api";
import { setAuthSession, type AuthUser } from "../lib/auth";
import { Button, Field } from "../components/ui";
import { Brand, Chip, Heading, Input, Notice } from "./ui";

export default function AccessPreview({ mode }: { mode: "sign-in" | "sign-up" }) {
  const [mfa, setMfa] = useState(false);
  const [step, setStep] = useState<"credentials" | "verification">("credentials");
  const [pendingSession, setPendingSession] = useState<{ token: string; user: AuthUser } | null>(
    null,
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const signup = mode === "sign-up";

  useEffect(() => {
    warmUpApi();
  }, []);

  async function proceed(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const data = new FormData(event.currentTarget);

    if (step === "verification") {
      const code = String(data.get("code") ?? "").trim();
      if (code !== "123456" || !pendingSession) {
        setError("Enter the six-digit verification code.");
        return;
      }
      setAuthSession(pendingSession.token, pendingSession.user);
      router.push("/workspace/");
      return;
    }

    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");
    const organisation = String(data.get("organisation") ?? "").trim();

    setSubmitting(true);
    try {
      const res = await apiFetch<{ token: string; user: AuthUser }>(
        signup ? "/auth/register" : "/auth/login",
        {
          method: "POST",
          body: JSON.stringify(signup ? { email, password, organisation } : { email, password }),
        },
      );
      if (mfa) {
        setPendingSession(res);
        setStep("verification");
        return;
      }
      setAuthSession(res.token, res.user);
      router.push("/workspace/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="pd pd-access-split">
      <section className="pd-access-left" aria-label={signup ? "Sign up" : "Sign in"}>
        <div className="pd-access-head">
          <Brand />
        </div>
        <div className="pd-access-body">
          <Heading level={1}>
            {step === "verification"
              ? "Verify your sign-in"
              : signup
                ? "Create your account"
                : "Sign in to Pynora"}
          </Heading>
          <p className="pd-muted">
            {signup
              ? "Set up a private knowledge workspace for your organisation."
              : "Access your workspaces, knowledge sources, and API keys."}
          </p>
          <form className="pd-form" onSubmit={(e) => void proceed(e)} key={step}>
            {step === "verification" ? (
              <>
                <Field
                  label="Verification code"
                  name="code"
                  inputMode="numeric"
                  maxLength={6}
                  pattern="[0-9]{6}"
                  placeholder="123456"
                  required
                />
                <p className="pd-muted">
                  Test code: <code>123456</code>
                </p>
              </>
            ) : (
              <>
                {signup && (
                  <Field
                    label="Organisation name"
                    name="organisation"
                    placeholder="Acme Microfinance"
                    required
                  />
                )}
                <Field
                  label="Email address"
                  name="email"
                  type="email"
                  placeholder="name@company.com"
                  required
                />
                <Field
                  label="Password"
                  name="password"
                  type="password"
                  placeholder="Enter your password"
                  minLength={8}
                  required
                />
                <label className="pd-checkbox">
                  <Input
                    type="checkbox"
                    checked={mfa}
                    onChange={(event) => setMfa(event.target.checked)}
                  />{" "}
                  Enable two-step verification
                </label>
                {signup && (
                  <label className="pd-checkbox">
                    <Input type="checkbox" required />
                    <span>
                      I agree to the <Link href="/legal/terms/">Terms of Service</Link> and{" "}
                      <Link href="/legal/privacy/">Privacy Policy</Link>.
                    </span>
                  </label>
                )}
              </>
            )}
            {error && <Notice tone="red">{error}</Notice>}
            <Button type="submit" disabled={submitting}>
              {submitting
                ? "Authenticating..."
                : step === "verification"
                  ? "Verify code"
                  : signup
                    ? "Create account"
                    : "Sign in"}
            </Button>
            {step === "verification" && (
              <Button
                variant="ghost"
                onClick={() => {
                  setStep("credentials");
                  setError("");
                }}
              >
                Back to sign-in
              </Button>
            )}
          </form>
        </div>
        <div className="pd-access-foot">
          <Link href={signup ? "/sign-in/" : "/sign-up/"}>
            {signup ? "Already have an account? Sign in" : "Create an account"}
          </Link>
          <Link href="/">Back to home</Link>
        </div>
      </section>

      <aside className="pd-access-right" aria-hidden="true">
        <div className="pd-collage-stage">
          <article className="pd-col-item pd-col-photo">
            <img
              src="/images/cafe-collaboration.jpg.jpg"
              alt=""
              style={{ objectPosition: "center 38%" }}
            />
          </article>

          <article className="pd-col-item pd-col-modular">
            <div className="pd-collage-top">
              <Chip tone="amber">Private Knowledge</Chip>
              <span className="pd-mono">PII MASKED</span>
            </div>
            <b>Cited answers from your own documents.</b>
            <p>
              Upload PDFs, handbooks, and policies. Every response traces back to its exact source
              page.
            </p>
          </article>

          <article className="pd-col-item pd-col-telemetry">
            <div className="pd-collage-top">
              <span className="pd-mono">:: WORKSPACE API</span>
              <span className="pd-mono">HTTP 200</span>
            </div>
            <svg viewBox="0 0 240 48" className="pd-collage-wave">
              <path
                d="M0 36 L36 26 L72 31 L108 14 L144 24 L180 10 L216 20 L240 15"
                fill="none"
                stroke="var(--color-amber)"
                strokeWidth="1.75"
              />
              <circle cx="108" cy="14" r="3.5" fill="var(--color-coral)" />
              <circle cx="180" cy="10" r="3.5" fill="var(--color-ink)" />
            </svg>
          </article>
        </div>
      </aside>
    </main>
  );
}
