# figma-make-app

Next.js App Router + React + Tailwind CSS project running inside Figma Make.

## Development Server

Figma Make supervises the Next.js development server on `$PORT` (default 8443). Do not start a second server.

- Preview URL: The user can access the running app through the preview panel
- Hot reload: Next.js Fast Refresh reflects changes to source files
- Production verification: `pnpm build` statically exports the app to `dist/`

## Project Structure

This is the canonical project structure. Start with task-relevant files below. Only follow imports or inspect other files when required, when a documented path is missing, or when the repository contradicts this guide.

- `src/app/layout.tsx` - Root layout, metadata, and global stylesheet imports
- `src/app/page.tsx` - `/` route; renders the Pynora landing page
- `src/landing/Landing.tsx` - Landing composition and client interactions
- `src/index.css` - Shared foundations, font wiring, and Tailwind CSS v4 import
- `package.json` - Dependencies and Next.js development, build, and formatting commands
- `next.config.ts` and `postcss.config.mjs` - Static export and Tailwind wiring
- `.mise.toml` - Toolchain versions for Node.js and pnpm

## Dependencies

- Runtime: React 19 and React DOM 19
- Styling: Tailwind CSS v4 with the `@tailwindcss/postcss` plugin
- Build tooling: Next.js 16, TypeScript, and Turbopack
- Formatting: oxfmt

## Styling

This project uses **Tailwind CSS v4** through the `@tailwindcss/postcss` plugin. `src/index.css` imports Tailwind with `@import "tailwindcss";`. Use Tailwind utilities where useful and keep landing-specific rules in `src/landing/landing.css` and `src/landing/sections.css`.

The root layout imports `src/index.css`, so global font wiring belongs there. Keep CSS `@import` statements first, then add any `@font-face` rules and font-family defaults.

Tailwind emits utility classes in `@layer utilities`, and CSS outside any cascade layer overrides every layer regardless of specificity. Put global element styles, such as resets and defaults for `body`, headings, `button`, or `input`, inside `@layer base { ... }` so utility classes on those elements still apply. Tailwind's Preflight already applies `box-sizing: border-box`, removes default margins, and sets `font: inherit` on form controls, so do not repeat those rules.

## Code quality

- Use double quotes for strings containing apostrophes (`"We're here to help"`), or escape them in single-quoted strings. An unescaped apostrophe in a single-quoted string breaks the build.
- Ensure JSX tags are closed and braces are balanced.
- Export components as default exports.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
