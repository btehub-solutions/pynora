"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ChartBarBigSharp,
  ChartLineSharp,
  Fire,
  Image2PlusSharp,
  LayoutSharp,
  MessageTextSharp,
  SlidersHorizontal,
  UserSharp,
} from "pixelarticons/react";
import LandingFooter from "../../landing/LandingFooter";
import LandingHeader from "../../landing/LandingHeader";
import PynoraMark from "../../landing/PynoraMark";

type Currency = "USD" | "NGN";

const rates = {
  USD: { symbol: "$", pro: 14.99, team: 24.99 },
  NGN: { symbol: "₦", pro: 24000, team: 40000 },
} as const;

function formatPrice(value: number, currency: Currency) {
  if (currency === "NGN") {
    return `₦${Math.round(value).toLocaleString("en-NG")}`;
  }
  return `$${value.toFixed(2).replace(/\.00$/, "")}`;
}

function FeatureIcon({ kind }: { kind: number }) {
  const icons = [
    ChartLineSharp,
    MessageTextSharp,
    ChartBarBigSharp,
    SlidersHorizontal,
    LayoutSharp,
    Image2PlusSharp,
    UserSharp,
  ];
  const PixelIcon = icons[kind % icons.length];
  return <PixelIcon className="pr-feat-icon" shapeRendering="crispEdges" aria-hidden="true" />;
}

const tiers = [
  {
    id: "free",
    name: "Free",
    badge: "light",
    description: "Your private workspace preview for testing sources.",
    cta: "Start Free",
    href: "/workspace/",
    features: [
      "Test Pynora's citation engine.",
      "Access on web and mobile.",
      "Limited queries and source uploads.",
      "Preview PII masking rules.",
      "Interactive playground & evaluation.",
      "Sample lending & policy packs.",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    badge: "orange",
    popular: true,
    description: "Full access to Pynora for teams shipping grounded answers.",
    cta: "Get Pro",
    href: "/workspace/",
    features: [
      "More access and query usage.",
      "Unlimited PDF, DOCX & XLSX sources.",
      "Faster grounded responses.",
      "Full REST API & SDK access.",
      "Evaluation suite & regression checks.",
      "Custom PII redaction policies.",
      "Chat and email support.",
    ],
  },
  {
    id: "team",
    name: "Team",
    badge: "split",
    description: "Secure, collaborative workspace for teams building with Pynora.",
    cta: "Get Team",
    href: "/workspace/",
    features: [
      "Even higher query limits.",
      "Even faster responses.",
      "Up to 30GB of storage /user.",
      "Domain name verification.",
      "Data export & audit history.",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    badge: "dark",
    description: "Private deployments powered by custom controls, API, and policies.",
    cta: "Contact Sales",
    href: "/pilot/",
    features: [
      "Custom data residency.",
      "Custom workspace policies.",
      "Custom API workflows.",
      "Audit logs.",
      "SAML SSO.",
      "White label.",
    ],
  },
] as const;

const matrixRows = [
  { label: "Workspace on web", values: [true, true, true, true] },
  { label: "Document Ingestion (PDF, DOCX, XLSX)", values: [true, true, true, true] },
  { label: "Verifiable Source Citations", values: [true, true, true, true] },
  { label: "PII Masking & Data Protection", values: [true, true, true, true] },
  { label: "REST API & Key Management", values: [false, true, true, true] },
  { label: "Evaluation & Quality Checks", values: [true, true, true, true] },
  { label: "Audit Logs & SAML SSO", values: [false, false, false, true] },
];

export default function PricingClient() {
  const [currency, setCurrency] = useState<Currency>("USD");
  const [student, setStudent] = useState(false);
  const [users, setUsers] = useState(2);

  const rate = rates[currency];
  const proPrice = student ? rate.pro * 0.5 : rate.pro;
  const teamTotal = rate.team * users;

  return (
    <div className="pynora pr-page">
      <LandingHeader />
      <main className="pr-main">
        <div className="pr-top">
          <h1 className="pr-title">Pricing</h1>
          <div className="pr-currency" role="group" aria-label="Currency">
            <button
              type="button"
              className="pr-curr-btn"
              aria-pressed={currency === "USD"}
              onClick={() => setCurrency("USD")}
            >
              USD ($)
            </button>
            <button
              type="button"
              className="pr-curr-btn"
              aria-pressed={currency === "NGN"}
              onClick={() => setCurrency("NGN")}
            >
              NGN (₦)
            </button>
          </div>
        </div>

        <section className="pr-grid" aria-label="Pricing plans">
          {tiers.map((tier) => (
            <div key={tier.id} className={`pr-col ${"popular" in tier && tier.popular ? "pr-col-popular" : ""}`}>
              {"popular" in tier && tier.popular && (
                <div className="pr-popular-bar">
                  <span>Popular</span>
                  <Fire shapeRendering="crispEdges" aria-hidden="true" />
                </div>
              )}
              <div className="pr-card">
                <div className="pr-card-head">
                  <div className="pr-tier-title">
                    <span className={`pr-badge pr-badge-${tier.badge}`} aria-hidden="true">
                      <PynoraMark />
                    </span>
                    <h2>{tier.name}</h2>
                  </div>
                  <p className="pr-tier-desc">{tier.description}</p>
                </div>

                <div className="pr-price-block">
                  {tier.id === "pro" && (
                    <>
                      <div className="pr-price-row">
                        <strong>{formatPrice(proPrice, currency)}</strong>
                        <span>/mo</span>
                        <span className="pr-info-dot" title="Billed monthly">i</span>
                      </div>
                      <small className="pr-tax">Excluding taxes</small>
                      <label className="pr-student">
                        <input
                          type="checkbox"
                          checked={student}
                          onChange={(e) => setStudent(e.target.checked)}
                        />
                        <span>I&apos;m a student</span>
                      </label>
                    </>
                  )}
                  {tier.id === "team" && (
                    <>
                      <div className="pr-price-row">
                        <strong>{formatPrice(rate.team, currency)}</strong>
                        <span>/user/mo</span>
                        <span className="pr-info-dot" title="Per active seat">i</span>
                      </div>
                      <small className="pr-tax">Excluding taxes</small>
                    </>
                  )}
                </div>

                <ul className="pr-features">
                  {tier.features.map((feat, idx) => (
                    <li key={feat}>
                      <FeatureIcon kind={idx} />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                {tier.id === "team" && (
                  <div className="pr-seat-calc">
                    <div className="pr-seat-price">
                      <strong>{formatPrice(teamTotal, currency)}</strong>
                      <span>/mo</span>
                    </div>
                    <div className="pr-seat-input">
                      <input
                        type="number"
                        min={1}
                        max={999}
                        value={users}
                        aria-label="Number of users"
                        onChange={(e) => setUsers(Math.max(1, Number(e.target.value) || 1))}
                      />
                      <span>Users</span>
                    </div>
                    <div className="pr-seat-btns">
                      <button
                        type="button"
                        aria-label="Decrease users"
                        onClick={() => setUsers((u) => Math.max(1, u - 1))}
                      >
                        −
                      </button>
                      <button
                        type="button"
                        aria-label="Increase users"
                        onClick={() => setUsers((u) => u + 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                )}

                <div className="pr-cta-box">
                  <Link href={tier.href} className="pr-cta pynora-pixel-arrow">
                    <span>{tier.cta}</span>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </section>

        <section className="pr-matrix" aria-label="Feature comparison">
          <div className="pr-matrix-head">
            <div className="pr-matrix-spacer" />
            {tiers.map((tier) => (
              <div key={tier.id} className="pr-matrix-tier">
                <div className="pr-tier-title">
                  <span className={`pr-badge pr-badge-${tier.badge}`} aria-hidden="true">
                    <PynoraMark />
                  </span>
                  <h3>{tier.name}</h3>
                </div>
                <Link href={tier.href} className="pr-matrix-cta pynora-pixel-arrow">
                  <span>{tier.cta}</span>
                </Link>
              </div>
            ))}
          </div>

          {matrixRows.map((row) => (
            <div key={row.label} className="pr-matrix-row">
              <div className="pr-matrix-label">
                <span>{row.label}</span>
                <span className="pr-info-dot" aria-hidden="true">i</span>
              </div>
              {row.values.map((has, i) => (
                <div key={i} className="pr-matrix-cell">
                  {has ? (
                    <span className="pr-check" aria-label="Included">✓</span>
                  ) : (
                    <span className="pr-dash" aria-label="Not included">—</span>
                  )}
                </div>
              ))}
            </div>
          ))}
        </section>
      </main>
      <LandingFooter />
    </div>
  );
}
