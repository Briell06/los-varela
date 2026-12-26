# Los Varela — Project Context

Los Varela is an e-commerce storefront built on a Django REST API and a TanStack Start frontend. Operators manage categories and products through Django admin; the storefront reads the API with TanStack Query, keeps cart/delivery/admin-session state in Zustand, and coordinates orders through WhatsApp.

UI copy and domain labels are **Spanish (Mexico)** (`LANGUAGE_CODE = "es-mx"`). There are no customer accounts, online checkout, payment processing, or order management; orders are coordinated through WhatsApp. `/admin` is protected by a server-only `ADMIN_PASSWORD` gate. Treat customer authentication, checkout, payments, and order management as future scope unless explicitly requested.

## Current State

### Backend (`backend/`)

- Django 6.1.4 + Django REST Framework 3.18.3, Python 3.14, dependencies managed by `uv` (`pyproject.toml`/`uv.lock`; `requirements.txt` is a generated export). Local development defaults to SQLite at `backend/db.sqlite3`; production targets Supabase Postgres (`los-varela`, `us-east-1`) via `DATABASE_URL` (transaction pooler) and `DIRECT_DATABASE_URL` for administrative/migration commands.
- Apps: `config` (environment-driven settings/storage/URLs) and `api` (domain, auth, permissions, queries, tests, management commands).
- Models (`backend/api/models.py`):
  - `Category`: UUID PK, `title`, `image`, `is_active`, timestamps, active/title index. Reverse relation: `products`.
  - `Product`: UUID PK, `title`, unique `slug`, `description`, `price` (non-negative constraint), optional compare-at `fake_price`, `image`, FK `category`, `is_active`, timestamps, active/order/category/price indexes.
  - Shared `ActiveQuerySet` provides active-only filtering.
- Admin (`backend/api/admin.py`) is branded "Los Varela"; product slug is prepopulated from title; image previews use safe `format_html` arguments and filters include `is_active`. The frontend `/admin` panel also manages the catalog through token-protected server functions that send the backend API key.
- API (`backend/api/urls.py`, `views.py`, `serializers.py`, `authentication.py`, `permissions.py`, `filters.py`, `utils.py`):
  - Root-mounted DRF router: `/categories/` and `/products/`, plus `/admin/`, `/api/schema/`, `/api/docs/`, `/api/redoc/`.
  - `CategoryViewSet`/`ProductViewSet` share `ActiveQuerysetMixin`; active-only by default, ordered by title/`-updated_at`; product filters/search/ordering/pagination unchanged (12/page, accent-insensitive search).
  - Serializers keep the exact contract: `ProductSerializer.category` is a read-only category title string, `category_id` is the category UUID, `CategorySerializer` has no nested products, decimals are JSON numbers (`COERCE_DECIMAL_TO_STRING = False`), generated id/timestamps are read-only.
  - Public active GETs are open; writes and `include_inactive=true` require `X-API-Key` matching server-only `BACKEND_API_KEY` (timing-safe auth, fail-closed, 401 on missing/invalid). Django admin uses session auth.
  - Media: production uses Supabase Storage (`config.storage.SupabaseS3Storage` via `django-storages`); local development serves filesystem media from `backend/media/` only in DEBUG.
- Management commands: `seed_catalog` loads fixture/media through `default_storage`; `import_catalog` imports the live catalog from `https://losvarelaadmin.pythonanywhere.com`, preserving UUIDs/slugs/timestamps/prices and recovering inactive products embedded in category responses; supports dry-run and is idempotent.
- Tests live in `backend/api/tests/` (42 tests: products, categories, auth, admin, seed/import, OpenAPI, storage; coverage ~85%). CI `.github/workflows/backend-ci.yml` runs Ruff, Django checks, migration check, SQLite+coverage tests, PostgreSQL tests, and a manual migration job via `DIRECT_DATABASE_URL`.
- Deployment docs: `backend/UPGRADE_PLAN.md`, `backend/docs/VERCEL_SUPABASE_DEPLOYMENT.md`, `backend/docs/CATALOG_MIGRATION.md`, `backend/docs/API_SECURITY.md`, `backend/README.md`.
- CORS allows `http://localhost:3000` and `https://los-varela.vercel.app` (env-extendable); allowed hosts include local hosts, Vercel deployment hostnames, and `losvarelaadmin.pythonanywhere.com` (legacy source). Backend Vercel project `los-varela-api` exists (`backend/` root, linked to GitHub); Supabase project `los-varela` exists (`us-east-1`).

### Frontend (`frontend/`)

- TanStack Start 1.x (React 19, Vite 8, Nitro 3), file-based routes in `src/routes`; router wired in `src/router.tsx` with TanStack Query SSR integration.
- In use: `@tanstack/react-router`, `@tanstack/react-query`, `@tanstack/react-form`, `zod`, `zustand` 5.1.1, Tailwind CSS v4, `radix-ui`/shadcn/ui (`new-york`) components in `src/components/ui`, `lucide-react`, `libphonenumber-js`, `react-intersection-observer`, and Biome. `@redux-devtools/extension` is a devDependency for Zustand devtools typing.
- Brand tokens are implemented in `frontend/src/styles.css` (deep green `#125441` primary, sage neutrals, ochre `#C89B4B` accent, warm off-white, Fraunces + Manrope, light/dark tokens, motion utilities and reduced-motion guardrails). The starter demo styles/palette are gone.
- Frontend URL routes are Spanish: `/` (landing), `/productos` (catalog with filters/search/ordering and infinite scroll), `/productos/$slug` (product detail using the product slug path param; legacy UUID paths redirect permanently to the slug URL), `/categorias`, `/carrito`, and the private `/admin` panel. Dynamic routes serve `/robots.txt`, `/sitemap.xml`, and `/llms.txt`; root not-found/error pages cover unknown or failing routes. Backend endpoints remain English (`/products/`, `/categories/`).
- Zustand stores persist in localStorage: `los-varela-cart` (items), `los-varela-user` (delivery details: receiver name, phones, delivery place id, and exact street address; persisted schema v2), and `los-varela-admin` (HMAC admin token). Official `devtools` middleware wraps all three stores, enabled only in development (`import.meta.env.DEV`); actions are namespaced (`cart/*`, `user/*`, `admin/*`) under connection `Los Varela`. An in-app Zustand panel is registered with TanStack Devtools in `src/integrations/zustand/devtools.tsx`.
- Cart/ordering flow: `delivery-locations.ts` defines delivery places/zones and fees; `phone.ts` formats and validates US (`+1`) and Cuban (`+53`) numbers; `delivery-info-form.tsx` saves delivery details including a required exact street address text field separate from the delivery place; `whatsapp.ts` builds the order message and `wa.me` URL including both the delivery place and exact address. The WhatsApp purchase button requires complete cart/delivery data (including address) plus `VITE_WHATSAPP_PHONE_NUMBER`.
- Desktop editorial experience is implemented across all public pages (the `/admin` panel is excluded):
  - Shared `SiteHeader` (sticky desktop nav with active states and cart count) and `SiteFooter` at `md+`; `MobileBottomNav` remains mobile-first and always shows the cart item with a count badge when non-empty.
  - Home: split hero, value chips, featured products, category preview, trust/ordering band, brand video section, and closing CTA; mobile layout preserved.
  - Products: sticky left filter rail with search, category chips, price range, and ordering at `lg+`; responsive product grid and infinite scroll.
  - Categories: responsive 2/3/5-column grid plus catalog callout.
  - Product detail: 2-column desktop layout with sticky purchase/info column, breadcrumbs, formatted USD pricing, and related-products carousel.
  - Cart: two-column desktop layout with sticky summary; mobile stack preserved; delivery form and WhatsApp CTA.
  - Error/404 states: centered `max-w-3xl` cards on desktop with proper `<h1>` headings.
- Accessibility and motion guardrails: Spanish `lang="es-MX"`, skip link, semantic landmarks/labels with sequential headings (cards and empty states are real headings), one visible `<h1>` per page (including route-level product/category error states), focus-visible rings, enlarged secondary tap targets, keyboard-safe mobile nav, SPA route-change focus/announcement, safe confirmation focus for clearing the cart, hidden duplicate card image links, global reduced-motion handling (animations/transitions/scroll reveal disabled; scroll reveal is transform-only and never fades content out), and the looping homepage brand video pauses under reduced motion while exposing an accessible 44px pause/play control.
- No automated frontend test runner exists yet. Verify with `bun run check`, `bunx tsc --noEmit`, `bun run build`, and browser/Playwright smoke checks at 320/390, 768/1024, and 1280/1366/1440/1920 widths.

### Root

- Root `package.json` / `package-lock.json` only provide the `shadcn` CLI devDependency; app dependencies live in `frontend/` and use Bun (`frontend/bun.lock`). Do not add pnpm/yarn lockfiles there.
- `opencode.json` configures the `shadcn` MCP server (and the repo's agent workflow is documented in `AGENTS.md`).
- The root `.gitignore` still contains broad patterns such as `*.json`, `*.toml`, `migrations`, `media`, and `static` (with exceptions for existing config files). When staging new/moved config files, `git status --ignored` and use `git add -f` or clean up the ignore rules. The repository already has commit history on `master`.

## Remaining Work

### Backend

1. **Deployment completion:** configure Supabase Storage bucket/public policy + S3 credentials, set Vercel/GitHub env vars (`DATABASE_URL`, `DIRECT_DATABASE_URL`, `SECRET_KEY`, `BACKEND_API_KEY`, Supabase storage vars), apply migrations to Supabase, import the live catalog (10 categories, 213 products including 81 inactive), deploy Vercel backend/frontend, update frontend `VITE_API_BASE_URL`/`BACKEND_API_KEY`, and retire the legacy PythonAnywhere source after verification.
2. Keep CORS/allowed hosts and API-key values in sync across Vercel environments.
3. Run the documented PostgreSQL test/migration verification once Supabase credentials are configured.

### Frontend

- Core storefront flows are implemented (home, catalog, categories, product detail, cart, WhatsApp ordering, admin panel, SEO routes, error/not-found states).
- Future scope only if requested: customer authentication, online checkout/payments, order management, additional catalog features, and an automated frontend test suite.

## Architecture Reference

- **Routing:** TanStack Router file-based routes in `src/routes`; never edit generated `src/routeTree.gen.ts`. Loaders prefetch TanStack Query data for the home, catalog, categories, and product-detail routes.
- **Server state:** TanStack Query `useInfiniteQuery`/`useQuery`/`useSuspenseQuery` helpers under `src/lib/api/`; do not mirror server state in Zustand.
- **Client/global state:** Zustand for cart, delivery details, and admin session, with localStorage persistence.
- **Validation/forms:** Zod schemas for API responses/search params/forms and TanStack Form for the search, filter, delivery, and admin forms.
- **UI:** shadcn/ui primitives in `src/components/ui` + Tailwind CSS v4 semantic tokens; `lucide-react` icons. Use Spanish (Mexico) copy and shared `formatPrice` USD formatting.
- **Language/locale:** UI strings Spanish (Mexico); backend domain naming in English; prices USD via `formatPrice`.
- **Lint/formatting:** Biome (tabs, double quotes, organized imports); `src/routeTree.gen.ts` and `src/styles.css` are excluded. `bun run check` should pass; run it with `bunx tsc --noEmit` and `bun run build` for verification.
- **Images/media:** Django `ImageField`; API serializes image URLs. Preserve `COERCE_DECIMAL_TO_STRING = False` unless the frontend explicitly needs string decimals.
- **Design direction:** calm, trustworthy, deep forest green + sage neutrals + restrained ochre accent; mobile-first storefront with a full desktop editorial experience. See `DESIGN.md`.
- **No frontend test runner yet:** use Biome/TypeScript/build checks plus browser/Playwright verification at the documented breakpoints.

## Conventions and Constraints

- Use Bun inside `frontend/` (`bun install`, `bun run dev`, `bun add`) and keep root limited to the shadcn CLI.
- Keep Spanish (Mexico) UI labels/copy and USD price formatting through `formatPrice`.
- Preserve existing backend serializer contracts and admin Spanish labels unless a backend change is explicitly required.
- Before substantial frontend work, follow the Intent workflow in `AGENTS.md`; before frontend/UI or shadcn work, load the mandatory skills/MCP guidance documented there.
- Update this file and `frontend/README.md` when architecture, routes, data flow, or verification commands change.
