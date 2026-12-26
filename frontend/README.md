# Los Varela — Frontend

TanStack Start storefront (React 19 + Vite + Nitro) with a mobile-first layout and a full desktop editorial experience across public pages. Product/architecture context is in [`../CONTEXT.md`](../CONTEXT.md); brand colors and UI guidelines are in [`../DESIGN.md`](../DESIGN.md).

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
bun run check          # Biome check (lint + format + import organization)
```
Type-checking is not a package script; run it from `frontend/` with `bunx tsc --noEmit`.

## Stack

- **Framework:** TanStack Start + TanStack Router (file-based routes in `src/routes`; generated `src/routeTree.gen.ts` — do not edit)
- **Data fetching:** TanStack Query (`useInfiniteQuery`/`useQuery`/`useSuspenseQuery`), with SSR integration wired in `src/router.tsx` / `src/integrations/tanstack-query/`
- **Forms/validation:** Zod schemas + TanStack Form (search, filters, delivery, admin)
- **Client state:** Zustand 5.1.1 with `persist` and dev-only `devtools` middleware for cart, delivery details, and admin session (never mirrors server state)
- **UI:** Tailwind CSS v4 + shadcn/ui (`new-york`, components in `src/components/ui`), `lucide-react` icons
- **Lint/formatting:** Biome (tabs, double quotes, organized imports; `src/routeTree.gen.ts` and `src/styles.css` excluded)
- **Mobile-first + desktop editorial:** phones (320/390px) are the primary target with a fixed bottom mobile navbar; desktop/PC gets the full editorial storefront experience (sticky header/footer, filter rail, sticky purchase/cart panels, related carousel). `/admin` is excluded from the desktop redesign. See [`../DESIGN.md`](../DESIGN.md) and [`../CONTEXT.md`](../CONTEXT.md).

## Structure

```
src/
  components/
    admin/              admin login/dashboard/forms
    cart/               cart item cards, summary, delivery form
    categories/         category cards and grid skeleton
    home/               homepage featured products, category preview, trust band
    pages/              route-level pages + error/not-found states
    products/           filters, category selector, product cards, purchase panel, carousel
    ui/                 shadcn primitives
    root-document.tsx, site-header.tsx, site-footer.tsx,
    mobile-bottom-nav.tsx, back-to-top-button.tsx
  integrations/
    tanstack-query/     TanStack Query SSR provider/devtools
    zustand/devtools.tsx  in-app Zustand panel registered with TanStack Devtools
  lib/
    api/                server fetch client, Zod schemas, query helpers/functions
    cart-store.ts, user-store.ts, admin-store.ts
    delivery-locations.ts, phone.ts, whatsapp.ts, format.ts, seo.ts, ...
  routes/               file-based routes (__root.tsx is the root layout)
  router.tsx            router creation + query SSR integration
  styles.css            Tailwind entry, brand tokens, motion utilities
```

## Brand and Styling

Use the palette in [`../DESIGN.md`](../DESIGN.md): deep green `#125441` primary, sage neutrals, ochre accent `#C89B4B`, warm off-white backgrounds, Fraunces display + Manrope body. Brand tokens and light/dark palettes are implemented in `src/styles.css` (the starter zinc/demo styles were removed). Copy is Spanish (Mexico); prices are in **USD** and always formatted through `formatPrice` (`src/lib/format.ts`).

## Responsive, Accessibility, and Motion

- **Target widths:** mobile 320/390, tablet 768/1024, desktop 1280/1366/1440/1920. Every public page should render without horizontal overflow at these widths.
- **Mobile-first layout:** fixed bottom `MobileBottomNav` for Inicio/Productos/Categorías/Carrito; cart nav item is always present and its badge/count appears when the cart has items. Home keeps its mobile brand header/footer; desktop header/footer are hidden below `md`.
- **Desktop editorial layout:** sticky `SiteHeader`/`SiteFooter` in `max-w-7xl`; products sticky left filter rail (`18rem`/`19rem` at `xl`) + responsive grid; categories 2/3/5 columns with callout; product detail 2-column sticky purchase/info panel + related carousel; cart 2-column sticky summary; centered error/404 cards.
- **Accessibility:** `lang="es-MX"`, skip link to `#contenido-principal` (with scroll margin for the sticky header), semantic landmarks/navs and sequential headings (home cards, category cards, and empty-state titles are real headings), one visible `<h1>` per page including route-level product/category error states, labeled form controls and error associations, alt text on product/category images, `aria-current` active nav, focus-visible rings on interactive controls, and enlarged tap targets for secondary links. SPA route changes move focus to `main` and announce the new page heading through a polite live region; destructive cart clearing moves focus to the safe “Cancelar” action and restores it on cancel; redundant image links in product/cart cards are hidden from tab order and assistive tech to avoid duplicate stops.
- **Motion:** subtle entry/card/scroll-reveal/cart feedback animations in `src/styles.css`. Scroll reveal moves content without fading it to invisible, and there are no infinite decorative drift/glow loops. Under `prefers-reduced-motion: reduce`, custom animations, transitions, smooth scrolling, scroll reveal, and cart feedback are disabled, scroll-reveal content stays visible, and the homepage brand video stays paused on its poster. The brand video also has a 44px pause/play control for WCAG 2.2.2 so users can stop the looping animation at any time.
- **Verification:** there is no automated frontend test runner. Run `bun run check`, `bunx tsc --noEmit`, and `bun run build`; verify public pages (home, products, categories, product detail, empty/populated cart, 404, error/product-not-found) in a browser/Playwright at the target widths, including reduced-motion emulation and automated accessibility (e.g. axe WCAG 2 A/AA + best-practice).

## Devtools

In development, `<TanStackDevtools>` is rendered in `src/components/root-document.tsx` with Router, Query, and Zustand plugins.

- **In-app Zustand panel:** click the TanStack Devtools button (top-right) and open the **Zustand** tab. It shows live state for:
  - **Carrito** — items, total item count, subtotal
  - **Usuario / entrega** — receiver name, phones, address id, resolved shipping location
  - **Administración** — session status/token
- **Redux DevTools extension (optional):** all three persisted stores use official `devtools` middleware in development only (`enabled: import.meta.env.DEV`), sharing connection name `Los Varela` with namespaced actions such as `cart/addItem`, `cart/removeItem`, `cart/setQuantity`, `cart/clearCart`, `user/saveUserInfo`, `user/setAddressId`, `admin/login`, and `admin/logout`.

## shadcn/ui

`components.json` is configured with style `new-york`, Tailwind v4, CSS variables, and aliases `#/components`, `#/lib`, `#/components/ui` (config file still declares `baseColor: "zinc"` as the generator base, while `src/styles.css` defines the Los Varela brand tokens). Add components from `frontend/`:
```bash
bunx shadcn@latest add button
```
The root `package.json` also provides the `shadcn` CLI devDependency and `opencode.json` exposes the shadcn MCP server.

## API

The Django backend runs by default at `http://localhost:8000` (see `backend/README.md`). Set `VITE_API_BASE_URL` to override the base URL (defaults to `http://localhost:8000`). All product prices are in **USD** and formatted via `formatPrice` (`src/lib/format.ts`).

Backend endpoints use versioned `/api/v1/` paths; server API clients call `/api/v1/products/` and `/api/v1/categories/`. Unversioned legacy aliases are kept temporarily on the backend for compatibility (see `backend/docs/API_VERSIONING.md`).

API access and TanStack Query helpers live in `src/lib/api/`:
- `client.server.ts` — server-only fetch client with error handling and Zod response validation.
- `params.ts` — Zod schemas/types for product filters, `/productos` route search params, and path params.
- `schemas.ts` — Zod schemas/types for products, categories, and DRF paginated responses.
- `products.server.ts` / `products.functions.ts` — server-only calls and `createServerFn` functions (`getProducts`, `getProduct`).
- `categories.server.ts` / `categories.functions.ts` — `fetchAllCategoriesFromBackend` walks all paginated category pages; `getAllCategories` server function returns the complete category list.
- `products.ts` — infinite-scroll and product-detail query helpers:
  - `productsInfiniteQueryOptions`, `useInfiniteProducts` (`useInfiniteQuery`)
  - `productQueryOptions`, `useSuspenseProduct` (`useSuspenseQuery`)
- `categories.ts` — `categoriesQueryOptions`, `useCategories` (`useQuery`) for the complete category list.
- `admin.server.ts` / `admin.functions.ts` — admin password verification (`ADMIN_PASSWORD`), token validation, full catalog fetch (`include_inactive=true`), and CRUD server functions for products/categories; admin server calls send `X-API-Key` from server-only `BACKEND_API_KEY`.
- `admin.ts` — admin catalog query and mutation hooks with cache invalidation for admin and public product/category queries.
- `query-config.ts` — `QUERY_CACHE_TIME` set to 30 minutes (`staleTime` and `gcTime`), applied in the root `QueryClient` defaults and query options.

Category lists do not include nested products. Category products are fetched through the products endpoint using the `category` query parameter (UUID): `/api/v1/products/?category=<category-uuid>`.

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
- `src/routes/index.tsx` prefetches home products (`productsInfiniteQueryOptions`) and categories (`categoriesQueryOptions`) with `Promise.allSettled`.
- `src/routes/productos.tsx` validates `category`, `search`, `min_price`, `max_price`, and `ordering` search params with `productSearchSchema`, derives `loaderDeps`, and prefetches the first infinite-scroll page with `context.queryClient.infiniteQuery(productsInfiniteQueryOptions(deps))` plus categories. The filter panel exposes search, category chips, price range (min/max), and ordering (`Recomendados`, recientes, precio, nombre).
- `src/routes/categorias.tsx` loads all categories with `context.queryClient.query(categoriesQueryOptions())` and has a route-level `CategoriesPageError`.
- `src/routes/productos_.$slug.tsx` validates the product slug path param with `slugParamsSchema`, loads product detail with `productBySlugQueryOptions(params.slug)` (which calls the backend `slug` filter), and renders `ProductDetailSkeleton`/`ProductDetailNotFound`/`ProductDetailError`. Legacy UUID paths (`idParamsSchema`) fetch by ID and permanently redirect (301) to the canonical slug URL. The loader also prefetches related products (`productsInfiniteQueryOptions({ search: product.category })`) so the related carousel is server-rendered with crawlable internal product links.

Frontend routes (URL paths) are in Spanish: `/`, `/productos`, `/productos/$slug` (product slug path param), `/categorias`, `/carrito`, plus private `/admin`. Backend API endpoints are English and versioned (`/api/v1/products/`, `/api/v1/categories/`).

## Administración (`/admin`)

- Set the server-only `ADMIN_PASSWORD` and `BACKEND_API_KEY` environment variables (see `.env.example`). Both are read in server functions via `process.env` and never exposed to the client. `BACKEND_API_KEY` must match the backend's `BACKEND_API_KEY` and is sent as `X-API-Key` for writes and `include_inactive=true` catalog fetches.
- `/admin` shows a TanStack Form password prompt when there is no persisted session. Successful login returns an HMAC token derived from `ADMIN_PASSWORD`; the token is stored in Zustand persist under `los-varela-admin` (localStorage), so the admin does not need to enter the password again until logging out. Changing `ADMIN_PASSWORD` invalidates existing tokens.
- The admin dashboard manages products and categories (create, edit, delete, toggle visibility) using server functions protected by token validation, multipart uploads for images, and TanStack Query mutations that invalidate both admin and public catalog caches. Admin product search filters include visibility (todos/activos/ocultos), category, text search, and ordering. Product slugs are generated automatically from the product name; opening a create/edit form scrolls it into view. Admin text search is also accent-insensitive (`normalizeSearchText`), matching the backend storefront search behavior. The Django admin is not installed; this panel is the only admin UI.
- Admin product validation requires `fake_price` (when entered) to be strictly greater than `price` and surfaces backend validation/conflict errors. Images are limited to JPEG, PNG, WebP, GIF, or AVIF up to 4 MB (`MAX_IMAGE_UPLOAD_BYTES` on the backend).
- Categories with products cannot be deleted: the confirmation explains the category has products and disables deletion until its products are deleted, matching the backend's `on_delete=PROTECT` HTTP 409 response.
- Admin catalog fetches include inactive products/categories via `include_inactive=true`; storefront queries remain active-only.

## Carrito y compra por WhatsApp

- `src/lib/cart-store.ts` persists cart items in Zustand under `los-varela-cart`; `src/lib/user-store.ts` persists delivery details under `los-varela-user` (receiver name, E.164 phone numbers, delivery location/place id, and the exact street address). User storage migrated to v2 so existing saved data keeps the delivery place and defaults the new exact address to empty.
- `src/lib/delivery-locations.ts` defines the delivery places/zones and their fees; the selected fee is added to the cart summary total. The exact address is a separate required text field because the delivery place determines the fee while the typed address tells the courier where to deliver.
- `src/lib/phone.ts` formats and validates US (`+1`) and Cuban (`+53`) phone numbers as the user types using `libphonenumber-js`.
- `src/components/cart/delivery-info-form.tsx` validates delivery details with TanStack Form and Zod, including the required exact address (up to 200 characters, `autocomplete="street-address"`); saved details prefill the form on future visits.
- `src/lib/whatsapp.ts` builds the order message and `wa.me` URL with all cart items, quantities, unit/line prices, subtotal, shipping place and cost, total, receiver name, both phone numbers, and the exact delivery address. The cart summary shows both the delivery place and exact address for review.
- Set `VITE_WHATSAPP_PHONE_NUMBER` to the destination WhatsApp number in international digits-only format (for example `5355123456`). Because it is a Vite client variable, it is read at dev/build time; restart the dev server or rebuild after changing it. When it is missing or invalid, the cart shows a disabled WhatsApp purchase button with an explanatory note. The button is also disabled until both the delivery place and exact address are saved.

## SEO

- Set `VITE_SITE_URL` to the public site origin (no trailing slash) so canonical links, Open Graph URLs, JSON-LD, `robots.txt`, and `sitemap.xml` use absolute production URLs. Local development uses `http://localhost:3000`; Vercel preview/production must set this at build time.
- `src/lib/seo.ts` centralizes absolute URL resolution, description truncation, social metadata, and JSON-LD builders for Organization, WebSite, WebPage, CollectionPage, ItemList, Product/Offer, and BreadcrumbList. Organization contact data comes from `VITE_WHATSAPP_PHONE_NUMBER` when configured. The WebSite graph includes a `SearchAction` targeting `/productos?search={search_term_string}`.
- Every indexable route sets a self-referencing canonical, Open Graph, and Twitter metadata, plus the default `robots` directive `index, follow, max-image-preview:large`. Product pages add `product:price:*` and `product:availability` Open Graph tags; filtered or searched `/productos` URLs render `noindex, follow` without a canonical; `/carrito` and `/admin` remain `noindex, nofollow`.
- The home route publishes a `WebPage` JSON-LD entity tied to the site Organization/WebSite graph. Product detail pages use slug URLs, visible breadcrumbs, Product/Offer structured data with the shared USD price, slug-based `sku`, `productID`, `mainEntityOfPage`, seller linked to the Organization `@id`, BreadcrumbList structured data, server-rendered related products, and a purchase/delivery information section. Product meta titles are capped at 60 characters with `buildPageTitle`. Product pages that return 404 render `noindex, follow`.
- The root route adds preconnect hints for Google Fonts and the configured API origin, loads the Google Fonts stylesheet directly in `<head>` (avoiding a blocking CSS `@import`), and sets baseline security headers (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, and `Permissions-Policy`).
- `src/routes/robots[.]txt.ts` serves a dynamic `robots.txt` that disallows `/admin` and `/carrito` and points to the sitemap.
- `src/routes/sitemap[.]xml.ts` dynamically lists the home, catalog, and categories pages plus every active product, using the latest product/category `updated_at` values for `<lastmod>` and including product/category/home images with `<image:title>` values through the sitemap image extension. It excludes cart, admin, filtered/search URLs, and inactive products.
- `src/routes/llms[.]txt.ts` serves an `llms.txt` summary of the storefront and its main pages for AI search and agent discovery using the configured site URL.

## Deployment

`bun run build` produces a self-contained Node server in `.output/`; run `node .output/server/index.mjs`. Set `VITE_SITE_URL` and `VITE_API_BASE_URL` at build time for the deployed frontend and Vercel-hosted Django backend, plus server-only `ADMIN_PASSWORD` and `BACKEND_API_KEY`. Production CORS on the backend allows `https://los-varela.vercel.app` (and env-configured preview/custom domains).
