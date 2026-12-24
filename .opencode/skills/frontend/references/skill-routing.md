# Frontend Skill Routing

Load the mandatory skills first, then load each conditional skill below only when its trigger matches the task. Use exact skill IDs.

## Mandatory for all frontend work

| Skill ID | Purpose |
| --- | --- |
| `ui-ux-pro-max` | UI/UX patterns, responsive layouts, color/typography systems, accessibility, icons, charts, and stack-specific implementation guidance. |
| `frontend-design` | Distinctive visual direction, typography, spacing, color, and non-templated UI decisions. |
| `react-best-practices` | React performance rules for waterfalls, bundles, server/client data fetching, re-renders, rendering, and JavaScript. |

## Conditional frontend skills

| Skill ID | Load when |
| --- | --- |
| `tanstack` | Any TanStack Query, Router, Start, Form, Table, Virtual, Store, Pacer, DB, AI, or Devtools work: routes, navigation/`Link`, search params, loaders, server functions, data fetching, caching, mutations, forms, or tables. |
| `shadcn` | Adding, composing, fixing, or styling shadcn/ui components; working with `components.json`, registries, themes, or design tokens. |
| `context7-mcp` | Working with any library, framework, SDK, API, or CLI where current documentation is needed (TanStack, React, shadcn, Tailwind, Zod, Zustand, etc.). |
| `browser` | Opening/reading pages, clicking through UI, taking screenshots, or inspecting console and network activity. |
| `view-transitions-api` | Adding page/state transitions, shared-element transitions, or native View Transition API integrations. |
| `migrate-radix-to-base` | Migrating Radix UI primitives or a shadcn project to Base UI. |
| `clerk-setup` | Adding or initializing Clerk authentication in a project. |
| `clerk-tanstack-patterns` | Clerk auth with TanStack Start in this stack. |
| `clerk-react-patterns` | Clerk auth in a React SPA (Vite/CRA). |
| `clerk-nextjs-patterns` | Clerk auth in Next.js. |
| `clerk-react-router-patterns` | Clerk auth with React Router. |
| `clerk-nuxt-patterns` | Clerk auth with Nuxt. |
| `clerk-vue-patterns` | Clerk auth with Vue. |
| `clerk-expo-patterns` | Clerk auth with Expo/React Native. |
| `clerk-android` / `clerk-swift` | Clerk native Android or Swift UI/auth work. |
| `clerk-custom-ui` | Custom sign-in/sign-up flows, appearance, themes, and hooks. |
| `clerk-orgs` | Organizations, multi-tenant workspaces, roles, and permissions. |
| `clerk-billing` | Clerk Billing, subscription plans, pricing tables, and entitlements. |
| `clerk-webhooks` | Clerk webhook verification and event syncing. |
| `clerk-testing` | End-to-end testing of Clerk auth flows. |
| `seo-expert` | Preferred SEO workflow for any search-visibility/SEO task in this repo; wraps `seo` + `seo-*` specialists and connects them to frontend/TanStack implementation. |
| `seo` | Entry-point router for SEO audits, content, technical SEO, schema, and visibility work. |
| `seo-page` / `seo-technical` / `seo-content` / `seo-audit` | Single-page, technical, content, or full-site SEO reviews. |
| `seo-schema` / `seo-images` / `seo-sitemap` / `seo-hreflang` | Structured data, image SEO, sitemaps, or international SEO. |
| `seo-geo` / `seo-ecommerce` / `seo-local` / `seo-maps` | AI-search visibility, e-commerce SEO, local SEO, or map intelligence. |
| `seo-cluster` / `seo-content-brief` / `seo-plan` / `seo-programmatic` | Content planning, briefs, or programmatic SEO strategy. |
| `seo-competitor-pages` / `seo-backlinks` / `seo-drift` | Competitor pages, backlink analysis, or SEO regression monitoring. |
| `seo-google` / `seo-bing` / `seo-matomo` / `seo-posthog` / `seo-dataforseo` | Search Console/GA4, Bing, Matomo, PostHog, or DataForSEO integrations when those analytics/data sources are relevant. |
| `seo-agentic` / `seo-firecrawl` / `seo-flow` / `seo-publish` / `seo-sxo` / `seo-unlighthouse` | Agent readiness, crawling, framework workflows, publishing, search-experience optimization, or Lighthouse audits. |
| `opencode` | Editing OpenCode configuration, plugins, skills, commands, or CLI behavior. |
| `find-skills` / `skillsmp:search-skills` | Looking for an installable skill or capability that is not already available. |
| `render-static-sites` / `render-web-services` / `render-deploy` / `render-docker` / `render-blueprints` | Frontend deployment, hosting, static-site routing, web-service config, Docker, or blueprints when deployment is explicitly in scope. |

## Not frontend skills

Do not load unrelated backend, infrastructure, database, or billing skills unless the user's task explicitly includes them. Examples: Render Postgres/Key Value/workers/cron, Clerk CLI management for non-UI work, or backend-only SEO data integrations.

## Loading protocol

1. Load `ui-ux-pro-max`, `frontend-design`, and `react-best-practices`.
2. Read `references/quality-gates.md` for the must-have quality baseline.
3. Inspect the task for conditional triggers.
4. Load matching installed conditional skills before editing.
5. Follow the specialist skill for its domain; reconcile its guidance with `DESIGN.md`, `CONTEXT.md`, and the user's request.
6. Optional external candidates are listed in `references/recommended-external-skills.md`; they are not installed. Do not claim to load them unless they are present in the host's skill list and were verified.
