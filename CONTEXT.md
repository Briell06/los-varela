# Los Varela — Project Context

Los Varela is an e-commerce storefront being built on top of an existing Django REST API and a TanStack Start starter. The backend already manages categories and products through Django admin and exposes a DRF API; the frontend is still the unmodified starter scaffold and has not been connected to the API.

UI copy and domain labels are **Spanish (Mexico)** (`LANGUAGE_CODE = "es-mx"`). No authentication, checkout, payments, or order management exists yet — treat those as future scope unless explicitly requested.

## Current State

### Backend (`backend/`)

- Django 5.2 + Django REST Framework 3.16, SQLite by default via `dj_database_url` (`DATABASE_URL` overrides; file at `backend/db.sqlite3`).
- Apps: `config` (project settings/URLs) and `api` (domain).
- Models (`backend/api/models.py`):
  - `Category`: UUID PK, `title`, `image`, `is_active`, timestamps. Reverse relation: `products`.
  - `Product`: UUID PK, `title`, unique `slug`, `description`, `price`, optional compare-at `fake_price`, `image`, FK `category`, `is_active`, timestamps.
- Admin (`backend/api/admin.py`) is branded "Los Varela"; product slug is prepopulated from title. This is currently the only write path intended for operators.
- API (`backend/api/urls.py`, `views.py`, `serializer.py`):
  - Root-mounted DRF router: `/categories/` and `/products/`, plus `/admin/`.
  - `CategoryViewSet` lists active categories ordered by title (paginated globally with `PageNumberPagination`).
  - `ProductViewSet` lists active products; supports `category`, `min_price`/`max_price`, accent-insensitive `search` (title, description, category title), `ordering` (`price`, `title`, `created_at`, `updated_at`), and pagination (`page`, 12 per page). Default ordering is `-updated_at`.
  - Current serializers: `ProductSerializer.category` is a read-only `StringRelatedField` (category title, not UUID) and `category_id` accepts/returns the category UUID; `CategorySerializer` exposes category fields only (no nested products). API decimals are returned as numbers (`COERCE_DECIMAL_TO_STRING = False`).
  - DRF configured with `PageNumberPagination` (`PAGE_SIZE = 12`) and default filter backends `DjangoFilterBackend`, `AccentInsensitiveSearchFilter`, `OrderingFilter`; `django-filter==26.2` is installed and documented in `backend/README.md`.
  - No auth/permissions configured — public write access exists on the ModelViewSets. Restrict writes before exposing the storefront publicly.
- Media is served in development from `backend/media/` (`category_images/`, `product_images/`); Pillow is required for `ImageField`.
- CORS allows `http://localhost:3000` and `https://los-varela.vercel.app`; `ALLOWED_HOSTS` includes `losvarelaadmin.pythonanywhere.com`.
- API tests exist in `backend/api/tests.py` covering pagination, category/price filters, search, ordering, and active-only listing.

### Frontend (`frontend/`)

- TanStack Start 1.x (React 19, Vite 8, Nitro 3), file-based routes in `src/routes`, router wired in `src/router.tsx` with TanStack Query SSR integration.
- Already installed: `@tanstack/react-router`, `@tanstack/react-query`, `@tanstack/react-form`, `zod`, Tailwind CSS v4, `radix-ui`, shadcn/ui components in `src/components/ui`, `lucide-react`, Biome.
- **Not yet installed:** `zustand`.
- Styling uses `frontend/src/styles.css` (Tailwind v4 + shadcn CSS variables) with leftover starter demo styles and a black/zinc shadcn palette. It has not been updated to the Los Varela brand tokens yet.
- `frontend/README.md` is still mostly generator boilerplate; `src/routes/index.tsx` is the starter home page.
- No frontend tests or test script.

### Root

- `package.json` / `package-lock.json` at the repo root only hold the `shadcn` CLI devDependency used by the repo's shadcn setup; the app itself uses Bun inside `frontend/`.
- `opencode.json` configures the `shadcn` MCP server.
- Git has no commits yet and the root `.gitignore` still ignores broad patterns such as `*.json`, `*.toml`, `migrations`, `media`, and `static` (see `AGENTS.md` before committing).

## Target Architecture

### Backend remaining additions

1. **Permissions:** restrict backend writes to authenticated/admin users (the `/admin` frontend panel already gates its server functions with `ADMIN_PASSWORD`, but the DRF endpoints remain publicly writable).

Implemented backend API additions: DRF `PageNumberPagination` (`PAGE_SIZE = 12`), `django-filter` + DRF search/ordering (`category`, `min_price`/`max_price`, `search`, `ordering` by `price`/`created_at`/`updated_at`), and API tests in `backend/api/tests.py`. See `backend/README.md` for query params.

### Frontend architecture

- **Routing:** TanStack Router file-based routes under `src/routes` (route tree is generated; never edit `src/routeTree.gen.ts`). Frontend URL routes are in **Spanish**: `/productos`, `/productos/$productId`, `/categorias`, `/carrito` (plus the private `/admin` panel); backend API endpoints remain English. Use router search params/loaders for catalog filters, pagination, product slug pages, and cart routes.
- **Server state:** TanStack Query for all API reads/mutations (products, categories, filters, pagination). Centralize API client/query options under `src/lib` or feature folders; keep query keys consistent and typed.
- **Client/global state:** Zustand for local UI state such as the shopping cart and persisted preferences; do not mirror server data in Zustand.
- **Validation:** Zod schemas for API response parsing, search params, forms, and cart payloads. TanStack Form is available for forms.
- **UI:** shadcn/ui components + Tailwind CSS v4; `lucide-react` icons. Prefer composing existing `src/components/ui` primitives over custom raw elements.
- **Lint/format:** Biome (tabs, double quotes, organized imports). `src/routeTree.gen.ts` and `src/styles.css` are excluded from Biome checks.
- **Language:** Spanish (Mexico) UI strings. Prices are in **USD** and formatted consistently via `formatPrice` (`Intl.NumberFormat` with `currency: "USD"`); tax/checkout rules remain undefined — confirm before hard-coding them.
- **Mobile-first (primary target):** the storefront is mainly designed for mobile devices. Use a **bottom mobile navbar** for primary navigation, and build four main pages: landing/home, products, categories, and cart. The **cart nav item is always present**; its badge/count appears when the cart has at least one item. Desktop/PC users get a **simple UI** (functional, uncluttered layout) — it is a secondary target, not the primary experience.
- **Core storefront flows to build:** landing page, products page (with category/search/price filters and pagination), categories page, product detail (by slug), cart page (Zustand), mobile bottom navbar, loading/empty/error states. Cart nav item is always visible. Backend API base URL should be configurable (do not hard-code production URLs in components).

## Design Direction

Brand identity is anchored by a deep forest green primary, **`#125441`**, paired with warm neutral surfaces and a muted ochre accent for highlights/promotions. Full token palette, typography, and component rules live in `DESIGN.md`.

## Conventions and Constraints

- Keep backend domain naming in English (models/fields) but admin labels/UI copy in Spanish; preserve existing Spanish verbose names.
- Use Bun inside `frontend/` (`bun install`, `bun run dev`); do not introduce pnpm/yarn lockfiles there even though some docs mention `pnpm dlx` for shadcn.
- Images are stored via Django `ImageField`; API serializes image URLs — configure media/static serving appropriately for each environment.
- Preserve `COERCE_DECIMAL_TO_STRING = False` unless the frontend explicitly needs string decimals.
- Before substantial frontend work, follow the Intent skill-loading workflow in `AGENTS.md`.
- No test infrastructure exists yet on the frontend; verify with `bun run check`/`bun run build` until a test runner is added.
