# Pynora Design System

Canonical visual and UI reference for Pynora across the landing site, authentication, pricing, and workspace dashboard.

---

## 1. Color Palette & Surface Elevation

Defined in `src/pynora-theme.css` and scoped for the dashboard in `src/product/product.css`.

### Core Brand & Dark Theme Tokens (`.pynora`, `.pd`)
| Token | Value | Usage |
| :--- | :--- | :--- |
| `--color-canvas` | `#080809` | Page canvas / pure black background (`--pd-bg`) |
| `--color-stage` | `#101013` | Subtle 1-step elevated card surface (`--pd-card`, `--pd-layer`) |
| `--color-surface` | `#18181b` | Secondary elevated surface |
| `--color-surface-raised` | `#222225` | Raised interactive/hover surface |
| `--color-ink` | `#f8f8f2` | Primary text (`--pd-text`) |
| `--color-muted` | `#b9b7af` | Secondary / supporting text (`--pd-muted`) |
| `--color-border` | `#28282b` | Default structural border |
| `--color-border-strong` | `#494642` | Strong / active border |
| `--color-amber` | `#ffad00` | Primary brand accent (`--pd-accent`) |
| `--color-signal-orange` | `#ff8100` | Secondary warm signal |
| `--color-coral` | `#ff4f2a` | Error / alert base (`--pynora-error`) |
| `--color-signal-red` | `#e72016` | Critical / destructive signal |
| `--color-focus` | `#ffbf53` | Focus ring & warning amber (`--pd-amber`) |
| `--color-art-map` | `#ecd2a4` | Data / illustration accent (`--pd-data`) |

### Dashboard Elevation & Input Surface (`.pd`)
- **Page background (`--pd-bg`):** `#080809` (`var(--color-canvas)`).
- **Card surface (`--pd-card`):** `#101013` (`var(--color-stage)`) in dark mode — a subtle 4–6% elevation step above `#080809`.
- **Card borders (`--pd-line` / `--pd-border`):** `rgba(255, 255, 255, 0.08)` for cards/dividers and `rgba(255, 255, 255, 0.13)` for interactive inputs/controls.
- **Form inputs & controls:** `color-mix(in srgb, var(--pd-bg) 55%, var(--pd-card))` so inputs stay subtly recessed without looking like harsh black cutouts.

### Light Theme Override (`:root[data-theme="light"] .pd`)
- `--pd-card: var(--color-canvas)`
- `--pd-line: var(--color-border)`
- `--pd-border: var(--color-border-strong)`

---

## 2. Typography

### Font Families
- **Display:** `--pynora-display` — `"Oxanium", "Arial", sans-serif`
- **Body / UI:** `--pynora-body` — `"Inter", var(--font-sans)`
- **Monospace:** `--pynora-mono` — `"JetBrains Mono", monospace`

### Landing Scale (`src/pynora-theme.css`)
- `--text-display`: `clamp(2.5rem, 7vw, 6rem)`
- `--text-h1`: `clamp(2.5rem, 6vw, 4.5rem)`
- `--text-h2`: `clamp(1.75rem, 4.5vw, 3.5rem)`
- `--text-h3`: `clamp(1.5rem, 3.5vw, 2.75rem)`
- `--text-h4`: `clamp(1.25rem, 2.5vw, 2rem)`
- `--text-body-large`: `1.25rem`
- `--text-body-base`: `1rem`
- `--text-body-small`: `0.8125rem`

### Dashboard Hierarchy (`src/product/product.css`)
Dashboard headings use calmer weights and tighter sizing for scannability:
- `.pd-h1`: `clamp(2rem, 4vw, 2.85rem)`, `font-weight: 600`, `letter-spacing: -0.025em`, `line-height: 1.1`
- `.pd-h2`: `clamp(1.1rem, 1.5vw, 1.25rem)`, `font-weight: 500`, `letter-spacing: -0.015em`, `line-height: 1.2`
- `.pd-h3`: `1rem`, `font-weight: 500`, `letter-spacing: -0.015em`, `line-height: 1.2`
- Body base: `0.9375rem`

---

## 3. Shape & Corner Radii

- **Dashboard cards (`--pd-radius`):** `0.75rem` (`12px`)
- **Dashboard controls (`--radius-control`):** `0.5rem` (`8px`) for buttons, inputs, selects, and textareas
- **Shared theme defaults (`src/pynora-theme.css`):** `--pynora-card-radius: 0.5rem`, `--pynora-control-radius: 0.375rem`, `--pynora-panel-radius: 0`

---

## 4. Iconography

### Standard UI Icons: `pixelarticons`
- **Package:** `pixelarticons` (`v2.4.2`), imported from `pixelarticons/react` (no `lucide-react` in UI components).
- **Rendering rule:** Always pass `shapeRendering="crispEdges"` and `aria-hidden="true"`, and style with `fill: currentColor` (never `stroke`, since `pixelarticons` uses filled `24x24` pixel-grid paths).
- **Centralized wrappers:**
  - Dashboard icons: `Icon` in `src/product/ui.tsx` (`Grid2x22Sharp`, `FilesSharp`, `SlidersHorizontal`, `MessageTextSharp`, `CheckboxOnSharp`, `Code`, `ChartBarBigSharp`, `UsersSharp`, `ShieldSharp`, `FolderSharp`, `ArrowRight`, `UploadSharp`, `MoreHorizontalSharp`, `Close`, `Plus`, `Key`, `Clock`, `Send`, `InfoBoxSharp`)
  - Shared button arrows: `ArrowIcon` in `src/components/ui.tsx` (`ArrowRight`)
  - Header & pricing: `CreditCardSharp` in `src/landing/LandingHeader.tsx`; `ChartLineSharp`, `MessageTextSharp`, `ChartBarBigSharp`, `SlidersHorizontal`, `LayoutSharp`, `Image2PlusSharp`, `UserSharp`, and `Fire` in `src/app/pricing/PricingClient.tsx`

### Brand Mark & Custom Pixel-Art Illustrations
- `src/landing/PynoraMark.tsx` — Pynora brand logo mark.
- Custom multi-color pixel-art SVGs (`shapeRendering="crispEdges"`) are used for bespoke brand illustrations and feature spotlights (`src/app/auth/page.tsx`, `src/app/contact/ContactClient.tsx`, `src/landing/CapabilityMarquee.tsx`, `src/landing/PilotArtwork.tsx`, `src/landing/UseCaseShowcase.tsx`, `src/landing/WorkspaceGallery.tsx`, `src/product/Overview.tsx`).

---

## 5. Key Files

| Purpose | File |
| :--- | :--- |
| Global palette & type tokens | `src/pynora-theme.css` |
| Base styles & `.arrow-icon` | `src/index.css` |
| Dashboard styles & elevation | `src/product/product.css` |
| Dashboard `Icon` & UI primitives | `src/product/ui.tsx` |
| Shared `Button` & `ArrowIcon` | `src/components/ui.tsx` |
| Dependencies (`pixelarticons`) | `package.json` |
