# Frontend Quality Gates

Apply these gates to every frontend change before calling it done. When optional installed specialists exist (accessibility, performance, Core Web Vitals, web-design-guidelines), load them; otherwise use this checklist as the baseline.

## 1. Accessibility (WCAG 2.2 AA baseline)

- Use semantic HTML landmarks (`header`, `nav`, `main`, `footer`, `section` with accessible names) and a logical heading hierarchy: one `h1`, no skipped levels.
- All interactive controls are real buttons/links; no clickable `div`/`span`. Icon-only controls have accessible names (`aria-label` or visually hidden text).
- Every action is keyboard-operable with visible `:focus-visible` styling; focus order follows visual order.
- Dialogs/menus trap focus while open, close on `Escape`, restore focus to the trigger, and expose `aria-expanded`/`aria-controls`/`aria-modal` correctly.
- Inputs have persistent visible labels (not placeholder-only), appropriate `type`/`autocomplete`/`inputmode`, and errors linked with `aria-describedby`; never rely on color alone.
- Text contrast meets 4.5:1 (normal) and 3:1 (large/UI boundaries); disabled and placeholder states remain legible.
- Images have meaningful `alt` text; decorative images use `alt=""` and `aria-hidden` where appropriate.
- Mobile touch targets are at least 44×44 CSS px with adequate spacing; hover-only affordances have keyboard/touch equivalents.
- Respect `prefers-reduced-motion`; avoid autoplaying motion and provide pause/stop for moving content.
- Support 200% text resize and reflow near 320px width without clipped content or horizontal scrolling.
- Page language is set correctly (`es-MX` for this storefront); link text and button labels are descriptive in Spanish.

## 2. Responsive and mobile-first behavior

- Primary target is mobile (common widths 320, 375, 390, 430px); verify tablet/desktop as secondary views.
- Bottom mobile navbar respects safe-area insets, does not cover content/actions, and keeps the Cart nav item always present; its badge/count appears only when the cart has at least one item.
- Layouts avoid horizontal overflow, clipped cards, overlapping fixed headers/navbars, and unstable image aspect ratios.
- Use one consistent responsive strategy (Tailwind breakpoints/tokens); grids adapt cleanly from 1 column up.
- Touch interactions work without hover; tap targets and bottom spacing prevent accidental triggers.

## 3. Visual design and UX quality

- Follow `DESIGN.md` tokens exactly: primary `#125441`, warm neutrals, ochre `#C89B4B` accent used sparingly; Fraunces + Manrope typography; consistent radii/shadows/borders.
- Establish clear visual hierarchy and intentional spacing rhythm; avoid generic purple/blue gradients, glassmorphism, emoji-as-icons, and default starter styling.
- Cover every UI state: loading (skeletons that preserve layout), empty, error with recovery action, disabled, pending/submitting, success, and partial data.
- Keep interactive feedback immediate: hover, focus-visible, active/pressed, disabled, loading; prevent layout shift between states.
- Copy is Spanish (Mexico), concise, consistent, and action-oriented. Errors explain what happened and how to fix it.
- Destructive actions require confirmation or clear undo; optimistic UI includes rollback on failure.
- Use `lucide-react` icons and existing `src/components/ui` primitives before creating raw controls.

## 4. Performance and Core Web Vitals

- Measure before optimizing; distinguish lab (Lighthouse/Unlighthouse) from field (CrUX/RUM) data. Optimize LCP, INP (never FID), CLS, and TTFB.
- LCP: server-render or prefetch primary content; prioritize the hero/LCP image (`fetchpriority="high"`, no lazy-load); preload critical fonts/assets; avoid client-only fetches for above-the-fold content.
- INP: minimize client JS and hydration work; split/lazy-load heavy components; defer third-party scripts; avoid long synchronous tasks and unnecessary re-renders.
- CLS: set explicit image/video dimensions, reserve space for async content, use `font-display: swap` with metric-compatible fallbacks, avoid injecting banners above existing content.
- Images: modern formats (WebP/AVIF), responsive `srcset`/`sizes`, correct compression, lazy-load below-the-fold images only.
- Data fetching: parallelize independent requests, avoid request waterfalls, use TanStack Query prefetching/SSR patterns, cache appropriately, and cancel stale requests.
- Long lists: paginate, use infinite loading accessibly, or virtualize only when measured/needed.
- Do not add dependencies or memoization without a measured need; follow `react-best-practices`.

## 5. Forms and validation

- Shared Zod schemas validate client and server inputs; validate on blur/submit, not on every keystroke by default.
- Preserve user input after errors, focus the first invalid field or error summary, and show field-level messages with `aria-invalid`/`aria-describedby`.
- Disable submit while pending and guard against double submissions; announce success/error states.
- Support keyboard-only completion, autofill, and screen readers; use TanStack Form patterns from the `tanstack` skill.

## 6. Navigation, routing, and state

- Use the `tanstack` skill for all TanStack work; verify current APIs with Context7 and matching Intent skills before editing.
- Internal navigation uses framework `<Link>`, not raw anchors or `window.location`; active nav states are accessible (`aria-current`/active styles) and back/forward/deep links work.
- URL search params are validated and normalized with Zod; preserve unrelated params and avoid full reloads.
- Server data lives in TanStack Query; Zustand holds client state (cart, preferences) and must not mirror server state. Persist only intentional, versioned data.
- Every route handles loading, error, not-found, and empty states without flashing misleading content.

## 7. Security, privacy, and content integrity

- Never inject unsanitized HTML (`dangerouslySetInnerHTML`); escape/validate user content and links.
- Keep secrets/server logic on the server; only `VITE_*` values reach the browser; never hard-code production URLs.
- Use external links with safe `rel` attributes where appropriate; verify image/API origins.
- Use Spanish (Mexico) copy and consistent formatting; do not hard-code currency/tax rules until confirmed.
- Do not add trackers, cookies, or third-party scripts without explicit scope and privacy consideration.

## 8. Code quality and verification

- TypeScript-safe patterns, no unnecessary `any`/casts, Zod at boundaries, `#/*` imports, Biome formatting/tabs/double quotes.
- Preserve unrelated changes; never hand-edit `src/routeTree.gen.ts`.
- Run from `frontend/`: `bun run check` (or `bun run lint`) and `bun run build`; fix errors rather than suppressing them.
- Verify in a browser (`browser` skill / Playwright MCP): mobile and desktop, keyboard/focus, loading/empty/error states, forms, navigation, console errors, failed network requests, and screenshots for visual review.
- For review/audit tasks, output findings with `file:line` where possible, categorized by severity, with concrete fixes and verification steps.
- Report what was checked, what could not be verified, and any remaining limitations.
