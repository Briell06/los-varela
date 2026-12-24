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
- **Mobile-first:** primary target is mobile devices with a bottom mobile navbar; main pages are landing, products, categories, and cart. The cart nav item is always present; its badge/count appears only when the cart has items. PC/desktop gets a simple UI. See [`../CONTEXT.md`](../CONTEXT.md).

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

The Django backend runs by default at `http://localhost:8000` (see `backend/README.md`). Set `VITE_API_BASE_URL` to override the base URL (defaults to `http://localhost:8000`).

API access and TanStack Query helpers live in `src/lib/api/`:
- `client.server.ts` — server-only fetch client with error handling and Zod response validation.
- `params.ts` — Zod schemas/types for product filters, `/products` route search params, and path params.
- `schemas.ts` — Zod schemas/types for products, categories, and DRF paginated responses.
- `products.server.ts` / `products.functions.ts` — server-only calls and `createServerFn` functions (`getProducts`, `getProduct`).
- `categories.server.ts` / `categories.functions.ts` — `fetchAllCategoriesFromBackend` walks all paginated category pages; `getAllCategories` server function returns the complete category list.
- `products.ts` — infinite-scroll and product-detail query helpers:
  - `productsInfiniteQueryOptions`, `useInfiniteProducts` (`useInfiniteQuery`)
  - `productQueryOptions`, `useSuspenseProduct` (`useSuspenseQuery`)
- `categories.ts` — `categoriesQueryOptions`, `useCategories` (`useQuery`) for the complete category list.
- `query-config.ts` — `QUERY_CACHE_TIME` set to 30 minutes (`staleTime` and `gcTime`), applied in the root `QueryClient` defaults and query options.

Categories no longer include nested products. Category products are fetched through the products endpoint using the `category` search/query parameter (UUID): `/products/?category=<category-uuid>`.

```tsx
import { useInfiniteProducts } from "#/lib/api";

const { data, fetchNextPage, hasNextPage, isFetchingNextPage } =
	useInfiniteProducts({
		category: categoryId,
		ordering: "price",
	});

const products = data.pages.flatMap((page) => page.results);
```

Route data loading:
- `src/routes/productos.tsx` validates `category`, `search`, `min_price`, `max_price`, and `ordering` search params with `productSearchSchema`, derives `loaderDeps`, and prefetches the first infinite-scroll page with `context.queryClient.infiniteQuery(productsInfiniteQueryOptions(deps))`.
- `src/routes/categorias.tsx` loads all categories with `context.queryClient.query(categoriesQueryOptions())`.
- `src/routes/productos_.$productId.tsx` loads product detail from the path param with `productQueryOptions(params.productId)`.

Frontend routes (URL paths) are in Spanish: `/productos`, `/productos/$productId`, `/categorias`, `/carrito`. Backend API endpoints remain English (`/products/`, `/categories/`).

## Deployment

`bun run build` produces a self-contained Node server in `.output/`; run `node .output/server/index.mjs`. Production CORS currently allows `https://los-varela.vercel.app`.
