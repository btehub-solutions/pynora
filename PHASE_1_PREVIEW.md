# Pynora Phase 1 product preview

This is a static, interactive design implementation of the Phase 1 pilot. It does
not authenticate users, provision workspaces or keys, send mail, process
documents, book pilots, or call a model or live API. The preview uses the fictional
Lagos Trust Microfinance example. Use fictional inputs only. Workspace and
organisation changes are held in React state within the workspace layout and
reset on reload. No phase is declared complete by this design preview.

## Review order

1. `/workspace/` — Workspace Overview: readiness, usage, activity, and actions.
2. `/workspace/knowledge/` — Knowledge Base: file selection, rights check,
   simulated Uploaded → Processing → Ready, failed-file example, and PII preview.
3. `/workspace/playground/` — Playground: cited answer, source dialog, example
   confidence states, unsupported answer, and session-only feedback.
4. `/workspace/api/` — request examples, simulated `Try it` responses, error codes,
   and one-time reveal of an unusable demo key.
5. `/workspace/evaluation/` — local CSV import, sample test set, deterministic
   example scores, thresholds, and acknowledged admin override.
6. `/workspace/list/`, `/workspace/pii/`, `/workspace/assistant/`,
   `/workspace/usage/`, and `/workspace/members/` — remaining workspace screens.
7. `/pilot/`, `/sign-in/`, `/sign-up/`, `/legal/terms/`, `/legal/privacy/`,
   `/legal/acceptable-use/`, and `/legal/dpa/` — pilot landing, access, and legal
   previews. The original homepage remains at `/`. Every **Explore the pilot**
   link goes straight to `/workspace/`, with no intermediate dialog.

## Design and implementation boundaries

The approved landing design system governs the product. Both surfaces inherit
`src/pynora-theme.css`, and workspace rules in `src/product/product.css` supply
layout and component adaptations only. The dashboard uses the landing mark,
charcoal panels, warm ivory, amber focus and selection, and the same editorial
type and one-pixel dividers. It has no separate blue palette. On phones the
workspace uses a safe-area-aware bottom navigation and stacked content. Legal
reading width is capped at 860px.

For a complete preview walkthrough, start with Lending knowledge, mark the PII
review, load and run the sample evaluation, create a demo key, then mark the
workspace live from Overview. Choose Operations archive in the workspace list to
inspect empty, paused, and quota-reached states. The API's scenario selector is
explicitly illustrative and does not bypass a production access control.

Live sign-in/MFA, permission enforcement, document processing, provider calls,
external API testing, and legally approved terms or a DPA are separate product
work. Processing locations are unconfirmed; no residency or compliance claims
are made here. No chat widget, operator console, onboarding wizard, cost
dashboard, notifications, analytics, WhatsApp, training, public hub, or billing
was added.
