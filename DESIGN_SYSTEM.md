# Product Design System

Version 1.0 · Reference baseline · Updated 2026

## Pynora landing implementation

The two homepage screenshots set the visual proportions for the Pynora landing
page. Preserve the pinned, edge-to-edge header (five left navigation cells,
elastic space, two right actions), the centered two-line headline with an
inline pixel accent, the single action beneath it, and the adjoining ruled
strip. Keep the hero free of eyebrow labels and supporting paragraphs; put the
explanation in the sections it introduces.

| Role         | Pynora treatment                                                                               |
| ------------ | ---------------------------------------------------------------------------------------------- |
| Stage / rule | `#101013` / `#28282B`                                                                          |
| Ink          | Warm ivory `#F8F8F2`                                                                           |
| Artwork      | Amber `#FFAD00`, orange `#FF8100`, coral `#FF4F2A`, and a red pixel accent                     |
| Hero action  | Outlined single CTA with a dark Pynora mark tile and stepped trailing chevron                  |
| Type         | DM Sans for the homepage's tightly tracked grotesk headline and navigation; Oxanium in dialogs |
| Focus        | Amber outline; state changes do not rely on color alone                                        |

Landing overrides are scoped to `.pynora` in `src/landing/landing.css`; actions
compose the design-system `Button` variants. Desktop dimensions key off the page
width, not viewport height: a 3.8% header, 42.7% hero, and 9.48% edge columns,
bounded where needed for readability and target size. The headline starts
about 32% down the hero and the CTA sits near its bottom edge. At 820px and
below, use a keyboard-operable menu and more compact marquee cells. This warmth
is specific to the public landing surface; the reference specimen is available
in the Next.js development app at `/design-system/`.

The stage artwork retains the reference's geometric silhouette: a faint curve
from the top left, a small hanging pixel ornament, amber edge blocks, and two
coral diamonds (one cropped by the lower edge). The Pynora pixel reader on the
left contains an Africa outline and Nigeria highlight derived from [Natural
Earth 1:110m countries, v5.1.2](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_110m_admin_0_countries.geojson)
(public domain). These graphics are decorative, not a map of hosting locations
or coverage. The strip presents Pynora capabilities instead of implying
partnerships or endorsements.

### Below the fold

The landing body extends the reference rhythm, not the reference site's content.
The home and cloud captures informed the wide concept stage, split introductions,
and contrast between dark copy and a saturated product plate. The careers
capture informed the numbered, edge-to-edge cards. The contact and editorial
captures informed the ruled navigation footer and warm closing bands.

| Shape or pattern                                | Use in the landing page                                                                                                                   |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Sticky feature index and alternating rows       | Introduce the four pilot capabilities with side-by-side copy and 5:3 artwork. Alternate which side holds the artwork on desktop.          |
| Evidence trail                                  | Use three distinct compositions for one example: a green source ledger, a cobalt question-and-answer spread, and an amber annotated page. |
| Tab rail, evidence cards, and feature poster    | Pair two quiet source and verification cards with one oversized example question on a saturated, illustrated field.                       |
| Split code frame                                | Present a readable API preview with Chat/Search selection, a labeled code area, and copy feedback.                                        |
| Diagonal guides and square tiles                | Give the coral pilot banner depth without crowding the copy or button.                                                                    |
| Oversized Pynora mark and four horizontal bands | Close the page after three columns of real in-page links. Orange, coral, red, and crimson are decorative only.                            |

New landing-body rules live in `src/landing/sections.css`. The split grids stack
below 768px, footer columns stack below 480px, and long code lines scroll within
their own panel. The wordmark returns to the top. Product navigation links to
sections. **Company** opens its information dialog; every **Explore the pilot**
entry links directly to `/workspace/`. Use the shared `PilotEntry` component
rather than introducing another pilot entry pattern.

### Shared frontend foundation

The approved landing design is the reference for all Pynora surfaces, including
the workspace, pilot information, access, and legal screens. Use the palette,
type, action colors, and panel geometry in `src/pynora-theme.css`. Product rules
may add layout-specific styles in `src/product/product.css`, but must not define
a separate palette or display typeface. Use the existing Pynora mark, charcoal
surfaces, warm ivory, DM Sans editorial headings, JetBrains Mono metadata,
one-pixel rules, and restrained amber accents. Reserve green and red for
meaningful success and error states.

### Motion and navigation

- **Pilot feature index:** Use real hash links and mark the current row with
  `aria-current="location"`. The bordered left index stays below the site
  header on desktop and becomes a two-column index above stacked rows on
  narrow screens. Keep the four illustrations distinct: mint source stickers,
  a blue citation plate, orange test prompts, and a gold API diagram. Figures
  are illustrative and never act as controls.
- **Capability marquee:** Use the reference’s full-bleed, ruled square cells,
  each roughly 407 × 407px at a 1,896px content width (21.45% of the width).
  Start with part of the leading cell clipped. Centre a monochrome label and
  icon instead of customer logos. One semantic list and two decorative copies
  create the loop. Place Pause/Play inside the strip so there is no extra
  toolbar row. Hover also pauses motion; reduced motion shows a static grid.
  Do not put links or actions inside the moving track.
- **Workspace gallery:** Never auto-advance. Use a numbered list, a slide count,
  and arrow buttons. The slide viewport accepts touch swipes and Left/Right,
  Home, and End keys. With reduced motion, selections jump directly to the slide.
  Keep the same question, document name, and page number throughout the evidence
  trail. The answer's citation advances directly to the highlighted passage;
  offscreen slides are inert. Compact the chapter controls into one row on mobile.
- **Use-case showcase:** A vertical tab rail selects one scenario at a time.
  Up/Down, Home, and End keys change the selected tab and its panel. Each panel
  pairs a source and verification step with a large example question. On
  narrow screens, place the feature poster immediately below the selector,
  then the supporting cards. Use original print artwork, not customer logos,
  claimed outcomes, or quotes without attribution.
- **Framework:** The Next.js App Router supplies `/`, metadata, and the
  development specimen. Production output is a static export to `dist/`.
  Interaction state stays in the client landing components; there are no
  service routes or new integrations.

**Scope:** This is the public landing surface for the active Nigeria pilot.
The source files, example answer, and citation are illustrative. The cURL
examples show the PRD's chat and search request shapes with environment-variable
placeholders; they do not send requests. Pilot actions explain the process and
do not collect signups. Do not imply live APIs, customer endorsements, or
capabilities from a locked phase.

### PRD v2.0 · Slice 1A content audit

| Surface                      | PRD source            | Landing treatment                                                                                                                                                                                                                                                          |
| ---------------------------- | --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Positioning and workspace    | §0.2–0.3, P1-02–08    | Nigeria pilot for private AI on an organisation’s own documents; knowledge base, configurable assistant, private API, and evaluation. Describe default personal-data masking as pilot design, not a verified control in this static site.                                  |
| Evidence trail and use cases | §0.6, P1-08–09, P1-14 | A fictional text PDF and supporting files illustrate a cited answer and its exact passage. The feature copy explains declining when evidence is insufficient. Use the shared example in `src/landing/pilotExample.ts` so the question, citation, and page stay consistent. |
| API preview                  | §0.8A, P1-10–13       | Show `POST /api/v1/workspaces/{workspace_id}/chat` and `/search` with server-side workspace keys. Use an origin-only HTTPS placeholder so the request path is appended once. The cURL preview sends no requests and is not the full developer documentation deliverable.   |
| Nigeria pilot                | §1.2A, P1-15          | Onboarding is hands-on by call, with evaluation of correctness, citations, and refusals before go-live. No instant setup, self-service wizard, or guaranteed results.                                                                                                      |

Use the phase status table and tagged requirements to resolve broad language
elsewhere in the PRD; the widget mentioned in §1.1 is locked under P1-17 [1B].
Do not imply product milestones, legal review, or launch readiness are complete.
The approved landing system supersedes the older visual tokens in §0.11 for
frontend design. The PRD still governs product scope, behaviour, and copy.

## 1. Purpose

This system translates the supplied Mistral web references into a reusable product
language. It is intentionally a system, not a page clone: future screens should
share the references' visual logic while remaining specific to the forthcoming
product requirements.

The system is:

- **Editorial:** large, tightly tracked headlines and deliberate negative space.
- **Technical:** visible grids, one-pixel rules, compact metadata, and exact alignment.
- **Direct:** short labels, clear hierarchy, and controls that look immediately actionable.
- **Signal-led:** neutral by default, saturated only when color communicates emphasis.

## 2. Reference audit

Patterns repeated across the ten supplied desktop and mobile references:

| Area       | Observed pattern                                             | System decision                                          |
| ---------- | ------------------------------------------------------------ | -------------------------------------------------------- |
| Canvas     | Near-black page with subtly lighter content panels           | `canvas` and `surface` semantic tokens                   |
| Structure  | Persistent 1px borders and asymmetric grid layouts           | Border-first section and card composition                |
| Typography | Neo-grotesk, tight display tracking, compact labels          | System grotesk stack with explicit display/body roles    |
| Color      | Orange-to-crimson brand bands; blue, pink, and green signals | Restricted accent palette; no decorative gradients in UI |
| Controls   | Compact rectangular buttons with minimal rounding            | 4px control radius and three action variants             |
| Cards      | Image/content regions separated by rules                     | Reusable bordered panels with explicit slots             |
| Forms      | Dark fields, visible labels, red required marker             | Persistent labels and high-contrast focus treatment      |
| Responsive | Desktop grids collapse to a linear mobile editorial flow     | Mobile-first single-column fallback at 768px             |
| Footer     | Large black field ending in stacked warm color bands         | Footer motif available for high-impact brand surfaces    |

The screenshots remain the visual source of truth. The source site URL is a
secondary reference for behavior and typography naming only.

## 3. Foundations

### Color tokens

Tokens live in `src/index.css` and are semantic at the point of use.

| Token                    | Value     | Use                                 |
| ------------------------ | --------- | ----------------------------------- |
| `--color-canvas`         | `#101013` | Primary page background             |
| `--color-surface`        | `#1A1A1E` | Cards and raised sections           |
| `--color-surface-raised` | `#202024` | Hover and nested surfaces           |
| `--color-ink`            | `#F5F3EF` | Primary text and inverse controls   |
| `--color-muted`          | `#89888F` | Secondary text and metadata         |
| `--color-border`         | `#2A2A2F` | Default structural rule             |
| `--color-border-strong`  | `#3B3A3F` | Interactive control outline         |
| `--color-orange`         | `#F58718` | Primary brand signal and focus      |
| `--color-vermilion`      | `#FF562D` | Required state and energetic panels |
| `--color-red`            | `#E62018` | Brand band only                     |
| `--color-crimson`        | `#CA0736` | Brand band only                     |
| `--color-blue`           | `#0082E6` | Informational signal                |
| `--color-pink`           | `#FF92DC` | Editorial signal                    |
| `--color-green`          | `#44BA82` | Positive signal                     |

Rules:

1. Use `canvas`, `surface`, `ink`, `muted`, and borders for most UI.
2. Use one saturated accent per local composition.
3. Never use color alone to convey state; pair it with a label, icon, or change in structure.
4. Body text on dark surfaces uses `ink`; secondary copy uses `muted` only when it
   meets the required contrast for its size.
5. Warm stacked bands are a brand motif, not a general-purpose gradient.

### Typography

The references use **ALT Mistral**, a proprietary face. The implementation uses a
metrics-compatible system grotesk stack (`Arial`, `Helvetica Neue`, sans-serif)
until the project confirms a licensed production typeface. Do not download or
redistribute the reference site's font without license approval.

| Role       | Size                         | Weight | Tracking      | Line height |
| ---------- | ---------------------------- | ------ | ------------- | ----------- |
| Display XL | `clamp(3.5rem, 7.7vw, 8rem)` | 500    | `-0.065em`    | 0.88        |
| Display L  | `clamp(2.6rem, 5vw, 5.5rem)` | 500    | `-0.055em`    | 0.95        |
| Heading M  | `clamp(1.6rem, 3vw, 3rem)`   | 500    | `-0.04em`     | normal      |
| Body L     | `1.05–1.35rem`               | 400    | normal        | 1.45        |
| Body       | `1rem`                       | 400    | normal        | 1.5–1.55    |
| Label      | `0.6875–0.75rem`             | 700    | `0.04–0.07em` | normal      |

Use sentence case. Reserve uppercase for metadata, tags, and section eyebrows.
Do not center long-form copy.

### Spacing and sizing

- Page gutter: `clamp(1.25rem, 3.8vw, 4.5rem)`
- Section spacing: `clamp(5rem, 11vw, 10rem)`
- Control radius: `4px`
- Maximum content width: `1600px`
- Primary spacing rhythm: 4, 8, 12, 16, 24, 32, 48, 64px
- Structural rules: always 1px; use semantic border tokens

### Layout

1. Use CSS Grid for page-level composition and Flexbox for one-dimensional groups.
2. Expose the grid with borders where it improves comprehension.
3. Prefer asymmetric desktop splits such as 60/40 and 2/1.
4. Collapse multi-column regions at 1024px when content becomes constrained.
5. Collapse to a single editorial column below 768px.
6. Never lock a page to screenshot dimensions; use fluid type, gutters, and content widths.

## 4. Components

### Button

Source: `src/components/ui.tsx`

- `primary`: off-white fill, dark text; highest emphasis.
- `secondary`: surface fill and strong border; equal or lower emphasis.
- `ghost`: no default container; tertiary action.
- All variants use a trailing directional arrow and a minimum 44px target.
- Hover may move by 2px. Focus uses a visible orange inset ring.
- Buttons must contain verbs. Use one primary button per local action group.

### Tag

Tags are compact filters or classification labels. Default is dark and muted;
selected is off-white and dark. Tags are buttons only when interactive. For
static metadata, render the same visual treatment with a non-interactive element.

### Field

- Labels remain visible at all times.
- Required fields use both the native `required` attribute and a visible marker.
- Placeholder copy is an example, never a substitute for the label.
- Textareas resize vertically and have a useful minimum height.
- Validation copy should appear immediately below the field and identify the repair.

### Pixel mark

The pixel mark is a generic system specimen, not a Mistral trademark recreation.
Use it sparingly at brand-scale moments. It is assembled from CSS blocks so its
color follows `currentColor`.

### Panels and cards

- Panels use `surface` over `canvas`.
- Separate media, label, content, and metadata regions with 1px rules.
- Avoid shadows; hierarchy comes from surface contrast and structure.
- Cards should not add rounding beyond the 4px control radius.

## 5. Interaction states

Every interactive component must implement:

1. **Default:** sufficient contrast and an obvious affordance.
2. **Hover:** subtle surface/color change; motion is optional support.
3. **Focus-visible:** 2px orange ring, never removed without replacement.
4. **Active/selected:** persistent change in fill plus contrast.
5. **Disabled:** reduced contrast plus native disabled semantics; no pointer events.
6. **Error:** text explanation and red signal; never red border alone.
7. **Loading:** preserve control dimensions and announce state when asynchronous.

Motion duration is 160ms for micro-interactions. `prefers-reduced-motion` removes
nonessential transitions and smooth scrolling.

## 6. Accessibility

Target: **WCAG 2.2 AA**.

- Use semantic landmarks, heading order, labels, buttons, and links.
- Maintain 4.5:1 contrast for normal text and 3:1 for large text and UI boundaries.
- Minimum pointer target is 44×44px unless an inline text link is exempt.
- Keyboard focus must be visible and must follow visual order.
- Decorative graphics use `aria-hidden="true"`.
- Do not encode meaning solely with color, position, or motion.
- Use native controls before custom widgets.
- Respect zoom to 200%, narrow 320px viewports, reduced motion, and forced colors.

## 7. Content guidance

- Lead with a concrete outcome, not a category.
- Use compact headlines and short supporting paragraphs.
- Action labels start with a verb: “Explore,” “Compare,” “Start,” “Contact.”
- Avoid exclamation marks and inflated claims.
- Metadata is factual and scannable.
- Error text explains what happened and how to resolve it.

## 8. Engineering conventions

- Tokens and global visual rules: `src/index.css`
- Reusable primitives: `src/components/ui.tsx`
- Page composition: `src/App.tsx`
- Use semantic tokens instead of literal colors in component styles.
- Keep components stateless until product behavior requires state.
- Preserve native element semantics and forward native props.
- Do not add a component library unless the PRD demonstrates repeated complexity
  that the existing primitives cannot support.

## 9. Quality checklist

Before a screen is ready:

- [ ] Matches the reference hierarchy, grid, surface, and typography principles
- [ ] Uses only documented tokens or adds a documented semantic token
- [ ] Works at 320px, 768px, 1024px, and wide desktop widths
- [ ] Has keyboard, hover, focus, selected, disabled, loading, and error states as applicable
- [ ] Uses valid landmarks and heading order
- [ ] Meets contrast and target-size requirements
- [ ] Has no layout shift from late-loading media
- [ ] Honors reduced motion
- [ ] Uses optimized local assets with dimensions and meaningful alternative text
- [ ] Includes tests for product-critical interaction states

## 10. PRD integration protocol

When the PRD arrives:

1. Map each user journey to a page and component inventory.
2. Reuse these foundations before creating product-specific patterns.
3. Identify any required state not represented here.
4. Define data contracts and responsive behavior before implementation.
5. Add only the semantic tokens required by the product.
6. Validate the first representative screen before scaling the system across routes.
