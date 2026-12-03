"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import LandingFooter from "../../landing/LandingFooter";
import LandingHeader from "../../landing/LandingHeader";

export default function ContactClient() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [details, setDetails] = useState("");
  const [updates, setUpdates] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <div className="pynora ct-page">
      <LandingHeader />

      <main className="ct-main">
        <section className="ct-hero" aria-labelledby="ct-title">
          <div className="ct-hero-left">
            <p className="ct-eyebrow">CONTACT</p>
            <h1 className="ct-title" id="ct-title">
              Get in touch with the team.
            </h1>
          </div>
          <div className="ct-hero-right">
            <p>Let&apos;s start your journey with private knowledge.</p>
          </div>
        </section>

        <section className="ct-body" aria-label="Contact options and form">
          <div className="ct-left">
            <h2 className="ct-help-title">Looking for help?</h2>

            <div className="ct-cards">
              <article className="ct-card">
                <div className="ct-card-head">
                  <svg className="ct-pixel-icon" viewBox="0 0 20 20" shapeRendering="crispEdges" aria-hidden="true">
                    <path fill="#158ade" d="M5 3h10v2H5zm-2 2h2v7H3zm12 0h2v7h-2z" />
                    <path fill="#ff8100" d="M2 8h4v5H2zm12 0h4v5h-4z" />
                    <path fill="#ffad00" d="M10 15h6v2h-6z" />
                  </svg>
                  <h3>Support.</h3>
                </div>
                <ul className="ct-bullets">
                  <li>
                    Visit our <Link href="/workspace/">Workspace preview</Link>.
                  </li>
                  <li>
                    <Link href="/sign-in/">Sign in</Link> to chat with support.
                  </li>
                  <li>
                    Review our <Link href="/pilot/">Pilot guide</Link> for onboarding.
                  </li>
                </ul>
                <Link href="/workspace/" className="ct-btn-dark pynora-pixel-arrow">
                  <span>Open workspace</span>
                </Link>
              </article>

              <article className="ct-card">
                <div className="ct-card-head">
                  <svg className="ct-pixel-icon" viewBox="0 0 20 20" shapeRendering="crispEdges" aria-hidden="true">
                    <path fill="#ff4f2a" d="M4 4h12v7H4z" />
                    <path fill="#f8f8f2" d="M9 11h2v6H9z" />
                    <path fill="#ffad00" d="M6 6h8v3H6z" />
                  </svg>
                  <h3>Press and events.</h3>
                </div>
                <p className="ct-card-copy">
                  Email us at <a href="mailto:press@pynora.ng">press@pynora.ng</a>.
                </p>
              </article>

              <article className="ct-card">
                <div className="ct-card-head">
                  <svg className="ct-pixel-icon" viewBox="0 0 20 20" shapeRendering="crispEdges" aria-hidden="true">
                    <path fill="#ffad00" d="M4 9h12v8H4z" />
                    <path fill="#b9b7af" d="M6 4h8v5H6zm2 2h4v3H8z" />
                    <path fill="#080809" d="M9 12h2v3H9z" />
                  </svg>
                  <h3>Privacy requests.</h3>
                </div>
                <p className="ct-card-copy">
                  You have rights regarding your data management. Contact us via our platform.
                </p>
                <Link href="/legal/privacy/" className="ct-btn-dark pynora-pixel-arrow">
                  <span>Submit here</span>
                </Link>
              </article>

              <article className="ct-card">
                <div className="ct-card-head">
                  <svg className="ct-pixel-icon" viewBox="0 0 20 20" shapeRendering="crispEdges" aria-hidden="true">
                    <path fill="#44ba82" d="M5 3h10v2H5zM3 5h14v10H3zm2 10h10v2H5z" />
                    <path fill="#080809" d="M7 7h2v2H7zm4 0h2v2h-2zm-2 3h2v3H9z" />
                  </svg>
                  <h3>Vulnerability disclosure.</h3>
                </div>
                <p className="ct-card-copy">
                  If you have found a security vulnerability on one of our products, you can report
                  it through our vulnerability disclosure program.
                </p>
                <a href="mailto:security@pynora.ng" className="ct-btn-dark pynora-pixel-arrow">
                  <span>Submit here</span>
                </a>
                <small className="ct-card-note">
                  General bugs shall be reported via our standard support channels.
                </small>
              </article>
            </div>
          </div>

          <div className="ct-right">
            <form className="ct-form" onSubmit={handleSubmit}>
              <label className="ct-field">
                <span>
                  First name<b>*</b>
                </span>
                <input
                  type="text"
                  required
                  placeholder="Ada"
                  value={firstName}
                  onChange={(e) => {
                    setFirstName(e.target.value);
                    setSubmitted(false);
                  }}
                />
              </label>

              <label className="ct-field">
                <span>
                  Last name<b>*</b>
                </span>
                <input
                  type="text"
                  required
                  placeholder="Nwosu"
                  value={lastName}
                  onChange={(e) => {
                    setLastName(e.target.value);
                    setSubmitted(false);
                  }}
                />
              </label>

              <label className="ct-field">
                <span>
                  Company email<b>*</b>
                </span>
                <input
                  type="email"
                  required
                  placeholder="ada.nwosu@company.ng"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setSubmitted(false);
                  }}
                />
              </label>

              <label className="ct-field">
                <span>
                  Role<b>*</b>
                </span>
                <input
                  type="text"
                  required
                  placeholder="Engineer"
                  value={role}
                  onChange={(e) => {
                    setRole(e.target.value);
                    setSubmitted(false);
                  }}
                />
              </label>

              <div className="ct-field">
                <label htmlFor="ct-project">
                  Tell us about your project, so we can connect you with the right team.<b>*</b>
                </label>
                <textarea
                  id="ct-project"
                  required
                  rows={4}
                  maxLength={1000}
                  placeholder="Please share your objectives and any specific requirements for deployment, performance or scale."
                  value={details}
                  onChange={(e) => {
                    setDetails(e.target.value);
                    setSubmitted(false);
                  }}
                />
                <span className="ct-counter">{details.length} / 1000</span>
              </div>

              <label className="ct-checkbox">
                <input
                  type="checkbox"
                  checked={updates}
                  onChange={(e) => setUpdates(e.target.checked)}
                />
                <span>I want to receive updates about new features and products from Pynora.</span>
              </label>

              <p className="ct-legal">
                By submitting this form, you agree with our{" "}
                <Link href="/legal/terms/">Terms of Service</Link>. We process your data to respond
                to your contact request in accordance with our{" "}
                <Link href="/legal/privacy/">Privacy Policy</Link>.
              </p>

              <button type="submit" className="ct-submit pynora-pixel-arrow">
                <span>Talk with our team</span>
              </button>

              {submitted && (
                <p className="ct-feedback" role="status">
                  Thanks, {firstName || "there"}. Your inquiry has been recorded in this preview for{" "}
                  {email}.
                </p>
              )}
            </form>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
