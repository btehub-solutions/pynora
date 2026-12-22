"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { setAuthSession, type AuthUser } from "@/lib/auth";

export default function AuthPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignup, setIsSignup] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await apiFetch<{ token: string; user: AuthUser }>(
        isSignup ? "/auth/register" : "/auth/login",
        {
          method: "POST",
          body: JSON.stringify(
            isSignup
              ? { email, password, organisation: email.split("@")[0] || "Workspace" }
              : { email, password },
          ),
        },
      );
      setAuthSession(response.token, response.user);
      router.push("/workspace/");
    } catch (err: any) {
      setError(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen bg-[#0a0a0a] flex items-center justify-center px-6 overflow-hidden">
      <div className="w-full max-w-[36rem]">
        {/* Logo */}
        <div className="w-12 h-12 mb-14">
          <svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
            <path fill="#f59e0b" d="M2 3h20l8 8v11H12v7H2zm10 8v4h10v-2l-2-2z" fillRule="evenodd" />
            <path fill="#fb923c" d="M2 17h28v5H12v7H2Z" />
            <path fill="#ef4444" d="M2 24h10v5H2Z" />
          </svg>
        </div>

        {/* Heading */}
        <h1 className="text-[2.5rem] font-normal text-[#fafafa] mb-3 tracking-[-0.02em] leading-[1.1] antialiased">
          Let's start building
        </h1>
        <p className="text-[1.0625rem] text-[#737373] mb-16 leading-normal antialiased">
          {isSignup ? "Create your account below" : "Login or signup below"}
        </p>

        {/* Error message */}
        {error && (
          <div className="mb-6 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit}>
          {/* Email field */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <label htmlFor="email" className="text-[0.9375rem] font-normal text-[#fafafa] antialiased">
                Email
              </label>
              {!isSignup && (
                <Link
                  href="/forgot-password"
                  className="text-[0.9375rem] text-[#737373] hover:text-[#fafafa] transition-colors duration-200 antialiased"
                >
                  Forgot password?
                </Link>
              )}
            </div>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="w-full h-14 px-4 bg-transparent border border-[#262626] rounded-[0.625rem] text-[1.0625rem] text-[#fafafa] placeholder:text-[#525252] focus:outline-none focus:border-[#404040] transition-colors duration-200 antialiased"
            />
          </div>

          {/* Password field */}
          <div className="mb-8">
            <label htmlFor="password" className="text-[0.9375rem] font-normal text-[#fafafa] mb-3 block antialiased">
              Password
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
              className="w-full h-14 px-4 bg-transparent border border-[#262626] rounded-[0.625rem] text-[1.0625rem] text-[#fafafa] placeholder:text-[#525252] focus:outline-none focus:border-[#404040] transition-colors duration-200 antialiased"
            />
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full h-14 bg-[#fafafa] hover:bg-[#e5e5e5] disabled:bg-[#525252] disabled:cursor-not-allowed text-[#0a0a0a] text-[1.0625rem] font-medium rounded-[0.625rem] transition-colors duration-200 antialiased"
          >
            {loading ? "Please wait..." : isSignup ? "Sign up" : "Continue"}
          </button>

          {/* Toggle signup/login */}
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => {
                setIsSignup(!isSignup);
                setError("");
              }}
              className="text-[0.9375rem] text-[#737373] hover:text-[#fafafa] transition-colors duration-200 antialiased"
            >
              {isSignup ? "Already have an account? Login" : "Don't have an account? Sign up"}
            </button>
          </div>
        </form>

        {/* Footer */}
        <div className="flex items-center justify-center gap-6 mt-16 text-[0.9375rem] text-[#525252] antialiased">
          <Link href="/terms" className="hover:text-[#737373] transition-colors duration-200">
            Terms of Service
          </Link>
          <Link href="/privacy" className="hover:text-[#737373] transition-colors duration-200">
            Privacy Policy
          </Link>
        </div>
      </div>
    </div>
  );
}
