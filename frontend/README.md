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

The Django backend runs by default at `http://localhost:8000` (see `backend/README.md`). Set `VITE_API_BASE_URL` to override the base URL (defaults to `http://localhost:8000`). All product prices are in **USD** and formatted via `formatPrice` (`src/lib/format.ts`).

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
- `admin.server.ts` / `admin.functions.ts` — admin password verification (`ADMIN_PASSWORD`), token validation, full catalog fetch (`include_inactive=true`), and CRUD server functions for products/categories.
- `admin.ts` — admin catalog query and mutation hooks with cache invalidation for admin and public product/category queries.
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
- `src/routes/productos.tsx` validates `category`, `search`, `min_price`, `max_price`, and `ordering` search params with `productSearchSchema`, derives `loaderDeps`, and prefetches the first infinite-scroll page with `context.queryClient.infiniteQuery(productsInfiniteQueryOptions(deps))`. The storefront filter panel exposes search, category chips, price range (min/max), and ordering (`Recomendados`, recientes, precio, nombre).
- `src/routes/categorias.tsx` loads all categories with `context.queryClient.query(categoriesQueryOptions())`.
- `src/routes/productos_.$productId.tsx` loads product detail from the path param with `productQueryOptions(params.productId)`.

Frontend routes (URL paths) are in Spanish: `/productos`, `/productos/$productId`, `/categorias`, `/carrito`. Backend API endpoints remain English (`/products/`, `/categories/`).

## Administración (`/admin`)

- Set the server-only `ADMIN_PASSWORD` environment variable (see `.env.example`). It is read in server functions via `process.env` and is never exposed to the client.
- `/admin` shows a TanStack Form password prompt when there is no persisted session. Successful login returns an HMAC token derived from `ADMIN_PASSWORD`; the token is stored in Zustand persist under `los-varela-admin` (localStorage), so the admin does not need to enter the password again until logging out. Changing `ADMIN_PASSWORD` invalidates existing tokens.
- The admin dashboard manages products and categories (create, edit, delete, toggle visibility) using server functions protected by token validation, multipart uploads for images, and TanStack Query mutations that invalidate both admin and public catalog caches. Admin product search filters include visibility (todos/activos/ocultos), category, text search, and ordering. Product slugs are generated automatically from the product name; opening a create/edit form scrolls it into view. Admin text search is also accent-insensitive (`normalizeSearchText`), matching the backend storefront search behavior.
- Admin catalog fetches include inactive products/categories via `include_inactive=true`; storefront queries remain active-only.

## Carrito y compra por WhatsApp

- `src/lib/cart-store.ts` persists cart items in Zustand under `los-varela-cart`; `src/lib/user-store.ts` persists delivery details under `los-varela-user` (receiver name, E.164 phone numbers, and delivery location id).
- `src/lib/delivery-locations.ts` defines the delivery locations and their fees; the selected fee is added to the cart summary total.
- `src/lib/phone.ts` formats and validates US (`+1`) and Cuban (`+53`) phone numbers as the user types using `libphonenumber-js`.
- `src/components/cart/delivery-info-form.tsx` validates delivery details with TanStack Form and Zod; saved details prefill the form on future visits.
- `src/lib/whatsapp.ts` builds the order message and `wa.me` URL with all cart items, quantities, unit/line prices, subtotal, shipping location and cost, total, receiver name, both phone numbers, and delivery address.
- Set `VITE_WHATSAPP_PHONE_NUMBER` to the destination WhatsApp number in international digits-only format (for example `5355123456`). Because it is a Vite client variable, it is read at dev/build time; restart the dev server or rebuild after changing it. When it is missing or invalid, the cart shows a disabled WhatsApp purchase button with an explanatory note. The button is also disabled until the delivery address is selected and the delivery form has been saved.

## SEO

- Set `VITE_SITE_URL` to the public site origin (no trailing slash) so canonical links, Open Graph URLs, JSON-LD, `robots.txt`, and `sitemap.xml` use absolute production URLs. Local development uses `http://localhost:3000`; `render.yaml` sets the Render web service URL.
- `src/lib/seo.ts` centralizes absolute URL resolution, description truncation, social metadata, and JSON-LD builders for Organization, WebSite, CollectionPage, ItemList, Product/Offer, and BreadcrumbList. Organization contact data comes from `VITE_WHATSAPP_PHONE_NUMBER` when configured.
- Every indexable route sets a self-referencing canonical, Open Graph, and Twitter metadata. Product pages add `product:price:*` and `product:availability` Open Graph tags; filtered or searched `/productos` URLs render `noindex, follow` without a canonical; `/carrito` and `/admin` remain `noindex, nofollow`.
- Product detail pages include visible breadcrumbs, Product/Offer structured data with the shared USD price, and BreadcrumbList structured data. Product pages that return 404 render `noindex, follow`.
- The root route adds preconnect hints for Google Fonts and the configured API origin, plus baseline security headers (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, and `Permissions-Policy`).
- `src/routes/robots[.]txt.ts` serves a dynamic `robots.txt` that disallows `/admin` and `/carrito` and points to the sitemap.
- `src/routes/sitemap[.]xml.ts` dynamically lists the home, catalog, and categories pages plus every active product, using `updated_at` for product `<lastmod>` values and including product/category/home images through the sitemap image extension. It excludes cart, admin, filtered/search URLs, and inactive products.
- `src/routes/llms[.]txt.ts` serves an `llms.txt` summary of the storefront and its main pages for AI search and agent discovery using the configured site URL.

## Deployment

`bun run build` produces a self-contained Node server in `.output/`; run `node .output/server/index.mjs`. Set `VITE_SITE_URL` at build time to the deployed frontend origin. Production CORS currently allows `https://los-varela.vercel.app`.
