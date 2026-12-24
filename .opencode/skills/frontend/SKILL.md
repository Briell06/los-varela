---
name: Frontend Workflow
description: Combined frontend workflow for Los Varela. Use for any frontend task involving React components, UI, visual design, styling, shadcn/ui, routing, data fetching, client state, accessibility, animations, responsive/mobile layouts, performance, or frontend quality reviews. Composes must-have frontend skills (ui-ux-pro-max, frontend-design, react-best-practices) with TanStack, shadcn, SEO, Context7, browser verification, quality gates, and routing to optional specialists.
license: MIT
metadata:
  version: "1.1.0"
---

# Frontend Workflow

Use this skill as the entry point for frontend work in Los Varela. It composes existing specialist skills instead of replacing them, and applies must-have quality gates so every UI change is accessible, responsive, performant, visually intentional, and verified.

## 1. Load the required skills first

Before planning or editing, load these skills by exact ID with the host's skill-loading mechanism (`skill` tool in OpenCode):

1. `ui-ux-pro-max` — UI/UX patterns, layouts, palettes, typography, accessibility, icons, charts, and stack guidance.
2. `frontend-design` — intentional visual direction, typography, color, hierarchy, and avoidance of generic defaults.
3. `react-best-practices` — Vercel React performance rules for components, data fetching, bundles, and rendering.

Then read these references:

- [`references/skill-routing.md`](references/skill-routing.md) — installed conditional skills and exact triggers.
- [`references/quality-gates.md`](references/quality-gates.md) — must-have accessibility, responsive, design, performance, form, navigation, security, and verification gates.
- [`references/recommended-external-skills.md`](references/recommended-external-skills.md) — top ecosystem must-have candidates that are **not installed** and require user confirmation before installation.

Load every conditional skill whose trigger matches the task. In particular:

- Load `tanstack` whenever the task involves TanStack Query, Router, Start, Form, or any other TanStack library (navigation links, routes, search params, loaders, server functions, data fetching, caching, mutations, tables, virtual lists, or forms).
- Load `seo-expert` for any SEO/search-visibility work; it wraps the installed `seo` suite and `seo-*` specialists and connects findings to frontend implementation.
- Load `shadcn` whenever the task touches shadcn/ui, `components.json`, registries, design tokens, or UI primitives.
- Load `context7-mcp` before writing code that uses a library or framework API.
- Load `browser` when verifying the UI in a browser or inspecting screenshots, console errors, or network requests.
- Load the relevant Clerk, SEO, view-transition, Radix migration, or Render skill only when that domain is in scope.
- If a recommended external specialist (for example `web-design-guidelines`, `accessibility`, `performance`, `core-web-vitals`, `frontend-ui-engineering`) is already installed, load it for the matching review/build task; otherwise apply `references/quality-gates.md`.

If the host cannot load one of the required skills, say so explicitly and continue with the available project docs and skills. Do not invent the missing skill's contents.

## 2. Ground the work in the project

Before changing files, read:

- `AGENTS.md`
- `CONTEXT.md`
- `DESIGN.md`
- `frontend/README.md` (and `backend/README.md` when API contracts are involved)

Key constraints for this repository:

- **Mobile-first:** primary experience is mobile with a bottom navigation bar; desktop/PC gets a simple secondary UI. The **cart nav item is always present**; its badge/count appears only when the cart has at least one item.
- **Language:** UI copy and URL routes are Spanish (Mexico); backend API endpoints stay English. Frontend routes are `/productos`, `/productos/$productId`, `/categorias`, `/carrito`.
- **Stack:** TanStack Start/Router/Query, React 19, Zustand for client state, Zod, shadcn/ui + Tailwind CSS v4, lucide-react, Biome, Bun.
- **Brand:** use the tokens in `DESIGN.md`, anchored by `#125441` deep green, warm neutrals, and `#C89B4B` ochre accent. Typography pairing is Fraunces + Manrope.
- **State:** TanStack Query owns server state; Zustand only for client state (cart, preferences). Never mirror server data in Zustand.
- **Routes:** never hand-edit `frontend/src/routeTree.gen.ts`; validate search params with Zod and use route loaders/prefetching.
- **Imports/tooling:** use `#/*` aliases, Bun commands in `frontend/`, and preserve unrelated user changes.
- **API config:** read the API base URL from configuration (`VITE_API_BASE_URL`), never hard-code production URLs in components.
- **Primitives:** compose existing `src/components/ui` primitives and `lucide-react` icons before creating raw controls.

## 3. Execute the workflow

1. **Frame:** identify the target route/component, user goal, data source, existing files, loading/empty/error states, and mobile-first behavior.
2. **Design:** apply `frontend-design` and `ui-ux-pro-max` together with `DESIGN.md`. Establish hierarchy, spacing, typography, accessible contrast, focus states, and responsive behavior before coding.
3. **Plan data and state:** confirm API contracts and Zod schemas; prefetch server data through TanStack Query where appropriate; keep cart/preferences in Zustand; use TanStack Form for forms.
4. **Implement:** apply `react-best-practices` and `references/quality-gates.md` while matching surrounding code style. Adapt Next.js-specific guidance to TanStack Start rather than copying it blindly. Use `shadcn` guidance for any shadcn primitive or token change.
5. **Review:** audit the result against `references/quality-gates.md` (accessibility, mobile/responsive, design/UX states, performance/CWV, forms, navigation/state, security, code quality). If `web-design-guidelines`, `accessibility`, `performance`, `core-web-vitals`, or similar external specialists are installed, run their review workflow; otherwise perform the review manually and state that no external review skill was installed.
6. **Verify:** run the relevant frontend checks (`bun run check` / `bun run lint`, `bun run build`, and `bun run format` only with `--write` when appropriate). When a browser is available, inspect mobile and desktop views, loading/empty/error states, keyboard focus, console errors, and failed network requests. Report checks that could not be run.

## 4. Resolve conflicts

- Explicit user requirements and repository docs override generic skill guidance.
- Use `frontend-design` and `ui-ux-pro-max` for visual/UX decisions, `react-best-practices` for React performance, and `references/quality-gates.md` for non-negotiable accessibility and correctness baselines.
- Prefer the most specific routed skill for a specialized domain (for example `tanstack` for routing/server functions, `shadcn` for component registry work, `view-transitions-api` for transitions, `seo-expert` for search visibility, a Clerk pattern skill for auth).
- Do not install new dependencies, install external skills, change global configuration, or alter unrelated files based only on generic skill advice; external skill installation requires explicit user confirmation and source review.

## 5. Report

State which skills were applied, what changed, which quality gates/checks were run, what could not be verified, and any remaining limitations.
