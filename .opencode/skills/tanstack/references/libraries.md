# TanStack Library Checklists

Use these checklists after loading Context7 docs and the matching local Intent skill. Confirm exact API names against the installed package version in `frontend/package.json`; the notes below are guardrails, not a substitute for current docs.

## Context7 query checklist

Resolve each library and query only the concepts needed for the task:

- **Query:** `queryOptions`, `infiniteQueryOptions`, `mutationOptions`, `useQuery`, `useSuspenseQuery`, `useInfiniteQuery`, `useMutation`, `QueryClient` loader prefetch/ensure methods, cache invalidation, optimistic updates, SSR dehydration/hydration.
- **Router:** file-based routes, `createFileRoute`, `validateSearch` with Zod, `loaderDeps`, loaders, `Link`, `useNavigate`, `redirect`, `beforeLoad`, path/search params, active link props, typed `from`/`to`.
- **Start:** `createServerFn`, input validation, server-only modules, environment variables, middleware/request context, server routes, SSR Query integration, streaming/deferred data.
- **Form:** `useForm`, `form.Field`, validators with Zod, field errors, submission state, arrays, listeners/subscriptions.
- **Table/Virtual/Store/Pacer/DB/AI/Devtools:** query the exact feature and adapter before using it.

Official docs fallback when Context7 is unavailable (state that Context7 was unavailable):

- Query: https://tanstack.com/query/latest/docs/framework/react/overview
- Router: https://tanstack.com/router/latest/docs/framework/react/overview
- Start: https://tanstack.com/start/latest/docs/framework/react/overview
- Form: https://tanstack.com/form/latest/docs/framework/react/overview

## Local Intent skill mapping

Run from `frontend/`:

```bash
bunx --no-install --package @tanstack/intent intent list
bunx --no-install --package @tanstack/intent intent load <package>#<skill>
```

Useful matches when listed:

| Task | Intent skill |
| --- | --- |
| React Router hooks/components (`Link`, `useNavigate`, `Outlet`, `CatchBoundary`) | `@tanstack/react-router#react-router` |
| Router + Query composition, SSR dehydration, per-request QueryClient | `@tanstack/react-router#compositions/router-query` |
| Navigation, active links, preloading, redirects, blockers | `@tanstack/router-core#router-core/navigation` |
| Loaders, `loaderDeps`, caching, pending/error states | `@tanstack/router-core#router-core/data-loading` |
| Search params validation, Zod adapters, `loaderDeps` | `@tanstack/router-core#router-core/search-params` |
| Type inference, `from`, `LinkProps`, avoiding casts | `@tanstack/router-core#router-core/type-safety` |
| Auth guards, `beforeLoad`, protected routes | `@tanstack/router-core#router-core/auth-and-guards` |
| Code splitting, `.lazy.tsx`, `getRouteApi` | `@tanstack/router-core#router-core/code-splitting` |
| Start React bindings, `createStart`, `useServerFn` | `@tanstack/react-start#react-start` |
| Start RSC (only if using `@tanstack/react-start/rsc`) | `@tanstack/react-start#react-start/server-components` |
| Devtools Vite plugin config | `@tanstack/devtools-vite#devtools-vite-plugin` |

## Router + navigation checklist

- Internal navigation uses `<Link to="..." search={...} params={...}>` or typed `linkOptions`; active nav items use `activeProps` / `activeOptions`.
- Programmatic navigation in events/async handlers uses `useNavigate` or `router.navigate`; guards use `redirect()` in `beforeLoad`/loader; render-time redirects use `<Navigate>`.
- Search state is validated with Zod and `validateSearch`; update it functionally (`search: (prev) => ({ ...prev, page: 1 })`) and avoid dropping unrelated params.
- Route loaders prefetch/ensure query data using router context's QueryClient and options shared with the component; no duplicate `useEffect` fetches.
- Use route `pendingComponent`, `errorComponent`, `notFoundComponent`/`notFound()` patterns where relevant.
- Never edit `src/routeTree.gen.ts`; verify route filenames follow TanStack conventions.
- Prefer inference and typed `from` options over `as any` or manual generics.

## Start + server functions checklist

- Server functions live in `*.functions.ts` (or colocated as appropriate), use `createServerFn`, and validate inputs with Zod using the installed version's documented validator API.
- Keep backend URLs, tokens, and server-only fetches in `*.server.ts` / `client.server.ts`; never import them into client components.
- Return serializable objects; normalize and validate backend responses before returning to the client.
- Preserve per-request SSR Query isolation (QueryClient from router context, `setupRouterSsrQueryIntegration`).
- Check whether APIs such as `.validator` vs `.inputValidator` or RSC/server-component APIs apply to the installed version before changing existing code.
- Only `VITE_*` env vars are exposed to the client; secrets stay server-side.

## Query checklist

- Define query keys centrally and build `queryOptions`, `infiniteQueryOptions`, and `mutationOptions` factories.
- Reuse the same options in route loaders and hooks; use QueryClient from router context in loaders.
- Forward abort signals where supported; handle loading, empty, and error states.
- `useInfiniteQuery` provides `initialPageParam` and `getNextPageParam`; next-page parameters derive from server pagination metadata.
- Mutations invalidate or update affected keys; optimistic updates include rollback; avoid broad invalidation when a narrow key is enough.
- Respect `query-config.ts` stale/gc times unless there is a deliberate reason.
- Keep server state in Query only; do not copy it into Zustand or local state.

## Form checklist

- Use `@tanstack/react-form` with shared Zod schemas; configure `defaultValues`, validators, and `onSubmit` through `useForm`.
- Render fields through `form.Field`; subscribe only to needed state; show accessible field errors and submission state.
- Map backend validation errors back to fields; prevent duplicate submissions; reset/invalidate relevant queries after successful mutations.

## Other TanStack packages

- Check whether the package is already installed before adding it.
- Load the relevant local Intent skill and query Context7 docs for the framework adapter.
- Table: memoize column definitions, keep server-side pagination/sorting/filtering controlled, and render consistent loading/empty states.
- Virtual: configure the scroll container, item measurement/estimates, overscan, and stable keys.
- Store: use for client/shared state, not as a replacement for Query's server cache; existing cart/preferences remain in Zustand unless a migration is requested.
- Pacer/DB/AI/Devtools: verify installed package and exact API before use; keep devtools development-only.

## Verification checklist

- Run `bun run check` (or `bun run lint`) and `bun run build` from `frontend/`.
- Use `browser` / Playwright MCP to test navigation, active links, deep links, search params, pagination, loading/empty/error states, forms, and console/network errors.
- Confirm generated route tree changes are tool-generated and the diff contains no unrelated edits.
