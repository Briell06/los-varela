# TanStack Skill Routing

Use exact skill IDs when loading related skills, and load only the ones whose triggers match the task. Do not reload a skill already loaded in the current turn.

## Mandatory for all TanStack work

| Resource | Why it is required |
| --- | --- |
| `context7-mcp` skill + Context7 MCP `resolve-library-id` → `query-docs` | Fetch current TanStack documentation for the installed version before writing code or stating API behavior. Never guess hooks, options, or server-function APIs. |
| `@tanstack/intent` CLI in `frontend/` | Load the repository's local package skills that match the task. Run `bunx --no-install --package @tanstack/intent intent list`, then `intent load <package>#<skill>`. If unavailable, report it and do not download a replacement. |

## Core frontend skills

| Skill ID | Load when |
| --- | --- |
| `frontend` | Any UI, navigation link/navbar, screen, component, layout, styling, accessibility, or state work. It internally routes to `ui-ux-pro-max`, `frontend-design`, and `react-best-practices`. |
| `ui-ux-pro-max` | Designing or reviewing UI/UX, responsive layouts, mobile navigation, palettes, typography, charts, icons, and component behavior. |
| `frontend-design` | Visual design direction, spacing, typography, color, hierarchy, and avoiding generic UI. |
| `react-best-practices` | Writing, reviewing, or refactoring React code for performance, waterfalls, bundles, rendering, and re-renders. |
| `shadcn` | Adding, composing, fixing, or styling shadcn/ui components, forms, registries, `components.json`, or design tokens. |
| `browser` | Verifying the running app in a browser, taking screenshots, or checking console/network behavior. Playwright MCP is the browser automation backend when available. |
| `view-transitions-api` | Adding route/page transitions, shared-element animations, or View Transition API integration. |
| `migrate-radix-to-base` | Migrating Radix UI primitives or a shadcn project to Base UI. |

## Domain-specific skills

| Skill ID | Load when |
| --- | --- |
| `clerk-setup` | Adding or initializing Clerk authentication. |
| `clerk-tanstack-patterns` | Clerk auth in a TanStack Start app. |
| `clerk-custom-ui` | Custom sign-in/sign-up flows, themes, and hooks. |
| `clerk-orgs`, `clerk-billing`, `clerk-webhooks`, `clerk-testing` | Organizations, billing, webhook sync, or auth E2E tests when in scope. |
| `seo-expert` and specific `seo-*` skills | Route metadata, structured data, sitemaps, content SEO, technical SEO, or any project SEO workflow (`seo-expert` wraps the installed `seo` suite). |
| `context7-mcp` | Any framework/library API work outside TanStack too, when current docs are required. |

## Supporting skills and tools

| Resource | Use for |
| --- | --- |
| TanStack Query Devtools / Router Devtools | Debugging cache, queries, route matches, and loaders in development only. |
| `find-skills` / `skillsmp:search-skills` | Discovering an installable capability only if the needed workflow is missing. |
| `opencode` | Editing OpenCode config, skills, plugins, or commands. |
| `render-static-sites` / `render-web-services` / `render-deploy` | Deployment/hosting tasks when explicitly in scope; not needed for normal TanStack coding. |

## Source-of-truth order

1. User's explicit request and repository docs (`AGENTS.md`, `CONTEXT.md`, `DESIGN.md`, `frontend/README.md`).
2. Context7 docs for the installed TanStack version and the local Intent skill for the relevant package.
3. Project frontend workflow skills (`frontend`, `react-best-practices`, `shadcn`, etc.).
4. Generic ecosystem guidance — adapt, never copy blindly from Next.js/React Router examples.
