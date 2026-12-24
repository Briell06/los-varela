---
name: TanStack Workflow
description: TanStack ecosystem workflow for TanStack Query, Router, Start, Form, Table, Virtual, Store, Pacer, DB, AI, and Devtools. Use for routing, navigation links/navbars, route loaders, search params, server functions, data fetching, caching, mutations, forms, tables, virtual lists, or any TanStack library work. Requires Context7 documentation and related skills before coding.
license: MIT
metadata:
  version: "1.0.0"
---

# TanStack Workflow

Use this skill whenever a task involves TanStack Query, TanStack Router, TanStack Start, TanStack Form, TanStack Table, TanStack Virtual, TanStack Store, TanStack Pacer, TanStack DB, TanStack AI, or TanStack Devtools. This includes navigation in a navbar, `<Link>` usage, route files, search params, loaders, server functions, API/fetch functions, query options, mutations, cache invalidation, forms, and tables.

## 1. Mandatory preflight

Complete these steps before planning or editing code:

1. **Load `context7-mcp` and consult Context7 MCP** for each TanStack library and feature involved:
   - Resolve the library ID first, then query focused docs for the exact feature you are about to implement.
   - Verify APIs and names against the installed version in `frontend/package.json`; do not rely on memory.
   - Confirm version-sensitive details in particular: `createServerFn` validation methods, route loader/query client APIs, `Link`/navigation props, `validateSearch` adapters, and form field APIs.
   - Do not write TanStack code from stale examples or from Next.js/React Router equivalents.
2. **Load the related project skills that match the task** (see `references/skill-routing.md`):
   - `frontend` for any UI, navigation, component, styling, layout, or accessibility work. It composes `ui-ux-pro-max`, `frontend-design`, and `react-best-practices`.
   - `react-best-practices` directly for non-UI React/performance work.
   - `shadcn` whenever shadcn/ui components, forms, primitives, registries, or tokens are involved.
   - `browser` for browser verification, screenshots, console, and network inspection.
   - `view-transitions-api` for route/page transitions.
   - `clerk-setup` / `clerk-tanstack-patterns` when authentication is involved.
   - SEO skills when route metadata, schema, or discoverability is in scope (`seo-expert` is the preferred project entry point and wraps the installed `seo` suite).
3. **Load matching local TanStack Intent skills** from `frontend/`:
   ```bash
   bunx --no-install --package @tanstack/intent intent list
   bunx --no-install --package @tanstack/intent intent load <package>#<skill>
   ```
   - Load the most specific matching local skill before editing. Common matches: `@tanstack/react-router#react-router`, `@tanstack/react-router#compositions/router-query`, `@tanstack/router-core#router-core/navigation`, `#router-core/data-loading`, `#router-core/search-params`, `#router-core/type-safety`, `@tanstack/react-start#react-start`.
   - If `@tanstack/intent` or a listed skill is unavailable, report the missing dependency instead of downloading a replacement.

Before changing files, also read `AGENTS.md`, `CONTEXT.md`, `DESIGN.md`, `frontend/README.md`, and the existing files around the area you will change.

## 2. Project shape and boundaries

The frontend is TanStack Start + TanStack Router + TanStack Query with React 19, Zod, Zustand, shadcn/ui, Tailwind v4, and Bun. Frontend routes are Spanish; backend API endpoints remain English.

Preserve the existing layered structure in `frontend/src/lib/api/`:

- `*.functions.ts` — TanStack Start `createServerFn` server functions, validated inputs, client-callable server boundary.
- `*.server.ts` and `client.server.ts` — server-only fetches/config. Never import these into client components or client routes.
- `*.ts` — query keys, `queryOptions`/`infiniteQueryOptions`, and query hooks built on the server functions.
- `params.ts` / `schemas.ts` — Zod schemas for route search params, server-function inputs, and API responses.
- `query-config.ts` — shared cache timing; reuse unless a feature has a documented reason to differ.
- `src/routes/*.tsx` — file routes with `validateSearch`, `loaderDeps`, `loader` prefetching, `head`, and components.
- `src/router.tsx`, `src/routes/__root.tsx`, and `src/integrations/tanstack-query/` — router + Query SSR wiring and per-request QueryClient context.

Follow these project rules:

- Never hand-edit `frontend/src/routeTree.gen.ts`; let TanStack Router generate it.
- Use `#/*` imports, Bun commands, and the existing query/provider patterns.
- Server state belongs in TanStack Query; do not mirror it in Zustand. Zustand is for client state like the cart and preferences.
- Keep route URLs and user-facing copy in Spanish (Mexico): `/productos`, `/productos/$productId`, `/categorias`, `/carrito`.
- Use Zod at server-function, route search, response, and form boundaries.
- Confirm exact APIs with Context7/Intent before using or changing any TanStack API.

## 3. Core ecosystem rules

### Router and navigation

- Use `Link` from `@tanstack/react-router` for internal navigation (`<Link to="/productos" search={...}>`), not `<a href>` or `window.location`. Use `activeProps`/`activeOptions` for active navbar states.
- Use `useNavigate` or `router.navigate` in event handlers and async flows; use `redirect()` in `beforeLoad`/loaders and `Navigate` for render-time redirects. Check the docs for typed `from` and `search` options.
- Define routes with `createFileRoute` and keep file naming correct for nested/escaped routes (for example `productos_.$productId.tsx`).
- Validate search params with Zod and `validateSearch`; derive `loaderDeps` for search-dependent loaders; update search params functionally so unrelated params are preserved. Read params/search through route-bound hooks or typed `from` options.
- Prefetch server data in loaders using the QueryClient from router context and the same query options consumed by the component. Do not duplicate loader fetches in `useEffect`. Use pending/error/not-found route boundaries where needed.
- Keep navigation type-safe; avoid `as any` casts and unnecessary type annotations that hide inference errors.

### TanStack Start and server functions

- Use `createServerFn` from `@tanstack/react-start` for client-callable server operations (fetching backend data, mutations, server-only work). Validate inputs with Zod using the API documented for the installed version.
- Keep secrets, backend base URLs, tokens, and server-only modules inside `.server.ts` files or server-function handlers. Only `VITE_*` variables are public client configuration.
- Return serializable data; parse/validate backend responses (for example with Zod) and keep API contracts typed. Forward cancellation signals where the server function/fetch API supports them.
- Respect the SSR Query integration: one QueryClient per request via router context, no module-level mutable request state, and proper dehydration/hydration. Check existing `router.tsx` and root provider before altering SSR behavior.
- Verify stale API names (for example validation method names on `createServerFn`) against Context7 and the matching Intent skill.

### TanStack Query

- Build reusable `queryOptions`, `infiniteQueryOptions`, and `mutationOptions` with centralized query key factories. Keep keys normalized and serializable.
- In loaders use the QueryClient's supported prefetch/ensure methods (`ensureQueryData`, `ensureInfiniteQueryData`, or the project's existing `queryClient.query`/`infiniteQuery` helpers) with the same options the component consumes.
- Use `useSuspenseQuery` for loader-prefetched/blocking data under Suspense, `useQuery` for client-only or non-blocking reads, and `useInfiniteQuery` with `initialPageParam` and `getNextPageParam` for paginated feeds.
- Handle loading, empty, and error states explicitly. Use `enabled` for dependent queries, `select` for derived data, and functional cache updates for mutations.
- On mutations, invalidate affected query keys or update the cache precisely; implement optimistic updates only with rollback. Keep `staleTime`/`gcTime` consistent with `query-config.ts` unless justified.
- Never duplicate server state in component state or Zustand, and never call hooks conditionally.

### TanStack Form

- Use `@tanstack/react-form` with Zod validation and shared schemas when forms are needed.
- Configure `defaultValues`, field validators, and submission handling through `useForm`; render fields with `form.Field` and subscribe to reactive form state deliberately. Keep validation errors accessible and display server-side field errors.
- Use the installed version's documented APIs for field errors, submission state, and array fields; verify with Context7 before implementing.

### Other TanStack libraries

- **Table:** use the React Table adapter and documented column/row model APIs; keep server-side pagination/sorting/filtering controlled; follow the matching official local skill if present.
- **Virtual:** use `useVirtualizer`/adapter APIs with measured sizing, stable keys, overscan, and the correct scroll container.
- **Store/Pacer/DB/AI/Devtools:** consult Context7 and the relevant local Intent/package skill first; only add a dependency when the task actually requires it. Use existing Zustand cart/preferences state unless a migration is explicitly requested.

## 4. Verification

- Run from `frontend/`: `bun run check` (or lint), `bun run build`, and tests if added. Fix type/lint/build errors rather than suppressing them.
- When a browser is available, use `browser` / Playwright MCP to verify:
  - Internal links and navbar navigation without full-page reloads, active states, back/forward, and deep links.
  - Search-param filters, pagination, loading/empty/error states, and SSR hydration without console errors.
  - Server-function requests, caching/invalidation, mutations, and forms.
- Confirm `src/routeTree.gen.ts` was regenerated by tooling and not edited by hand.
- Report which Context7 queries, project skills, and Intent skills were used, what was checked, and any remaining limitations.

## References

- [`references/skill-routing.md`](references/skill-routing.md) — related skills, MCPs, and triggers.
- [`references/libraries.md`](references/libraries.md) — per-library checklists and local Intent skill mapping.
