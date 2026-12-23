# Los Varela — Frontend

TanStack Start storefront (React 19 + Vite + Nitro). Product/architecture context is in [`../CONTEXT.md`](../CONTEXT.md); brand colors and UI guidelines are in [`../DESIGN.md`](../DESIGN.md).

## Getting Started

Use **bun** (lockfile is `bun.lock`):
```bash
cd frontend
bun install
bun run dev          # http://localhost:3000
```

Scripts:
```bash
bun run dev            # Vite dev server on port 3000
bun run build          # Production build (Nitro output in .output/)
node .output/server/index.mjs   # Run production server
bun run generate-routes  # Alias for vite build
bun run lint           # Biome lint
bun run format         # Biome format (does not write; use biome format --write to apply)
bun run check          # Biome check
```

## Stack

- **Framework:** TanStack Start + TanStack Router (file-based routes in `src/routes`; generated `src/routeTree.gen.ts` — do not edit)
- **Data fetching:** TanStack Query, with SSR integration wired in `src/router.tsx` / `src/integrations/tanstack-query/`
- **Forms/validation:** Zod (TanStack Form available)
- **Client state:** Zustand (planned — install with `bun add zustand`; do not mirror server state)
- **UI:** Tailwind CSS v4 + shadcn/ui (`new-york`, components in `src/components/ui`), `lucide-react` icons
- **Lint/formatting:** Biome (tabs, double quotes, organized imports; `src/routeTree.gen.ts` and `src/styles.css` excluded)
- **Mobile-first:** primary target is mobile devices with a bottom mobile navbar; main pages are landing, products, categories, and cart. The cart button/nav item appears only when the cart has items. PC/desktop gets a simple UI. See [`../CONTEXT.md`](../CONTEXT.md).

## Structure

```
src/
  components/ui/       shadcn primitives
  integrations/        TanStack Query SSR/devtools setup
  lib/                 utilities and shared helpers (API client/schemas go here or in feature folders)
  routes/              file-based routes (__root.tsx is the root layout)
  router.tsx           router creation + query SSR integration
  styles.css           Tailwind entry and design tokens
```

## Brand and Styling

Use the palette in [`../DESIGN.md`](../DESIGN.md): deep green `#125441` primary, sage neutrals, ochre accent `#C89B4B`, warm off-white backgrounds. `src/styles.css` currently contains starter demo styles and a black/zinc shadcn palette — replace them with the brand tokens as storefront UI is built. Copy is Spanish (Mexico).

## shadcn/ui

`components.json` is configured with aliases `#/components`, `#/lib`, `#/components/ui` and Tailwind v4. Add components from `frontend/`:
```bash
pnpm dlx shadcn@latest add button
```
The root `package.json` also provides a `shadcn` CLI devDependency and `opencode.json` exposes the shadcn MCP server.

## API

The Django backend runs by default at `http://localhost:8000` (see `backend/README.md`). The frontend is not connected to it yet; planned API additions include DRF pagination and django-filter filtering. Keep the API base URL configurable and validate responses with Zod.

## Deployment

`bun run build` produces a self-contained Node server in `.output/`; run `node .output/server/index.mjs`. Production CORS currently allows `https://los-varela.vercel.app`.
