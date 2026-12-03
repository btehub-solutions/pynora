"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button, Field } from "../components/ui";
import { Brand, Card, Heading, Input, Notice } from "./ui";

export default function AccessPreview({ mode }: { mode: "sign-in" | "sign-up" }) {
  const [mfa, setMfa] = useState(false);
  const [step, setStep] = useState<"credentials" | "verification">("credentials");
  const [error, setError] = useState("");
  const router = useRouter();
  const signup = mode === "sign-up";

  function proceed(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === "verification") {
      const code = new FormData(event.currentTarget).get("code");
      if (code !== "123456") {
        setError("Use the six-digit preview code shown below.");
        return;
      }
    } else if (mfa) {
      setError("");
      setStep("verification");
      return;
    }
    router.push("/workspace/");
  }

  return (
    <main className="pd pd-access">
      <div className="pd-access-wrap">
        <Brand />
        <Card>
          <Heading level={1}>
            {step === "verification"
              ? "Verify your sign-in"
              : signup
                ? "Create an account"
                : "Sign in to Pynora"}
          </Heading>
          <Notice>
            Use fictional data only. This preview doesn’t create an account or send credentials.
          </Notice>
          <form className="pd-form" onSubmit={proceed} key={step}>
            {step === "verification" ? (
              <>
                <Field
                  label="Verification code"
                  name="code"
                  inputMode="numeric"
                  maxLength={6}
                  pattern="[0-9]{6}"
                  required
                />
                <p className="pd-muted">
                  Preview code: <code>123456</code>
                </p>
              </>
            ) : (
              <>
                {signup && (
                  <Field
                    label="Organisation name"
                    name="organisation"
                    placeholder="Lagos Trust Microfinance"
                    required
                  />
                )}
                <Field
                  label="Email address"
                  name="email"
                  type="email"
                  placeholder="ada@lagostrust.example"
                  required
                />
                <Field
                  label="Demo password"
                  name="password"
                  type="password"
                  placeholder="Use a fictional password"
                  minLength={8}
                  required
                />
                <label className="pd-checkbox">
                  <Input
                    type="checkbox"
                    checked={mfa}
                    onChange={(event) => setMfa(event.target.checked)}
                  />{" "}
                  Try the optional verification step
                </label>
                {signup && (
                  <label className="pd-checkbox">
                    <Input type="checkbox" required />
                    <span>
                      I have reviewed the <Link href="/legal/terms/">draft terms</Link> and{" "}
                      <Link href="/legal/privacy/">privacy notice</Link>.
                    </span>
                  </label>
                )}
              </>
            )}
            {error && <Notice tone="red">{error}</Notice>}
            <Button type="submit">
              {step === "verification"
                ? "Verify demo code"
                : signup
                  ? "Preview account creation"
                  : "Continue to preview"}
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
          <div className="pd-access-foot">
            <Link href={signup ? "/sign-in/" : "/sign-up/"}>
              {signup ? "Sign in instead" : "Preview sign-up"}
            </Link>
            <Link href="/workspace/">Skip to workspace</Link>
          </div>
        </Card>
      </div>
    </main>
  );
}
