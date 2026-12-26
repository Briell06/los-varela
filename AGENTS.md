# Repository Guide: Los Varela

## Required Reading (All Agents)

Before making changes in this repository, read the project `.md` files to load context:
- `AGENTS.md` (this file) — operational rules, commands, and gotchas
- `CONTEXT.md` — product scope, current state, target architecture, and planned backend/frontend work
- `DESIGN.md` — brand palette (`#125441` green primary), tokens, typography, and UI rules
- `backend/README.md` — backend setup, models, API endpoints, and query params (read before backend work)
- `frontend/README.md` — frontend setup, stack, structure, and styling notes (read before frontend work)

Do not skip these docs; they are the source of truth for architecture, conventions, and design decisions.

## Mandatory Skills and MCP Usage

- **Frontend/UI work:** Whenever creating or updating any component or visual portion of the application, or doing anything related to the frontend, you MUST use both the `ui-ux-pro-max` skill and the `frontend-design` skill before making changes, and follow their guidance together with `DESIGN.md`.
- **shadcn/ui work:** Whenever working with shadcn/ui (components, design tokens, `components.json`, registry, CLI, styling primitives, etc.), you MUST use the shadcn MCP server and load the `shadcn` skill before making changes.
- **Library work:** Whenever working with any library, framework, SDK, or API (including setup, migration, configuration, debugging, or API usage), you MUST use the Context7 MCP server (`context7` namespace) to resolve the library and fetch its current documentation before writing code or stating library facts. Prefer Context7 over memory or web search.
- **Intent skills:** For substantial frontend work, follow the Intent workflow in the "Intent Skills (Frontend)" section below.

Two independent apps, no root task runner:
- `backend/` — Django 6.1 + DRF 3.18 API (Python 3.14, uv-managed; SQLite local, Supabase Postgres production, Supabase Storage media, Vercel deployment)
- `frontend/` — TanStack Start (React 19, Vite, Nitro) storefront

The root `package.json`/`package-lock.json` only provide the `shadcn` CLI devDependency; app dependencies live in `frontend/` and use Bun.

## Critical Git Gotcha

The root `.gitignore` is broad boilerplate that still excludes patterns such as `*.json`, `*.toml`, `migrations`, `media`, and `static` (with exceptions for a few tracked config files). New or moved files matching those patterns can silently disappear from `git status`/`git add -A`, including:
- root `package.json`, `package-lock.json`, `opencode.json`
- `frontend/package.json`, `frontend/tsconfig.json`, `frontend/biome.json`, `frontend/components.json`, `.vscode/`
- `backend/api/migrations/*` (new migrations never appear in `git status`)
- any new `pyproject.toml` / `*.json` config

Use explicit `git add -f` for these files when staging, or clean up the ignore rules. Check `git status --ignored --short` if a new config/migration is missing. Ignore rules live in the root `.gitignore`; there is no `frontend/.gitignore`.

## Backend (`backend/`)

Setup and run (Python 3.14 installed; dependencies managed with `uv` from `pyproject.toml`/`uv.lock`; `requirements.txt` is a generated export):
```bash
cd backend
uv sync
uv run python manage.py migrate
uv run python manage.py runserver
uv run python manage.py test        # tests live in api/tests/
uv run ruff check . && uv run ruff format --check .
```

Key facts:
- Apps: `config` (environment-driven settings/storage/URLs/wsgi) + `api` (domain, auth, permissions, tests, commands). `manage.py` sets `DJANGO_SETTINGS_MODULE=config.settings`.
- Routes: canonical DRF router under `/api/v1/` serves `/api/v1/categories/`, `/api/v1/products/`; legacy unversioned `/categories/`, `/products/` remain as temporary aliases (hidden from OpenAPI schema via `config/schema.py`). `/api/schema/`, `/api/docs/`, `/api/redoc/` are OpenAPI docs. Django admin and `/admin/` were removed.
- `Category` and `Product` use UUID PKs, `is_active` soft-hiding, Spanish model/API labels (`es-mx`), images under `category_images/`/`product_images/`. `Product` has `price` (non-negative constraint), optional compare-at `fake_price` (constraint: null or strictly greater than `price`), and FK `category` with `on_delete=PROTECT` (deleting a category with products returns HTTP 409). Models have active/order/category/price indexes. `audit_catalog` checks legacy data before constraints/migrations.
- `ProductSerializer.category` is a read-only `StringRelatedField` returning the category title (not UUID) and `category_id` accepts/returns the category UUID; `CategorySerializer` returns category fields only (no nested products — fetch category products with `/api/v1/products/?category=<uuid>`). Decimals are returned as numbers (`COERCE_DECIMAL_TO_STRING: False`). Serializers validate `fake_price > price` and images (JPEG/PNG/WebP/GIF/AVIF, max `MAX_IMAGE_UPLOAD_BYTES` default 4 MB).
- Product list full-text search is case- and accent-insensitive (`api.filters.AccentInsensitiveSearchFilter`), including `ñ` normalized to `n`, via portable SQL functions for SQLite/Postgres; see `backend/README.md`.
- Public active reads are open and throttled per IP (`public_read`, default 600/min). Writes and `include_inactive=true` require `X-API-Key` matching `BACKEND_API_KEY` (`api/authentication.py`, `api/permissions.py`) with timing-safe UTF-8 byte comparison (non-ASCII key → 401) and are throttled under `api_write` (default 60/min); frontend admin server functions send it from server-only `BACKEND_API_KEY`. Throttling is best-effort per serverless instance; pair with Vercel WAF. Tests are in `api/tests/` (91 tests, coverage ~84%).
- DB uses `dj_database_url`: local SQLite `backend/db.sqlite3`; production Supabase Postgres via `DATABASE_URL` (transaction pooler) and `DIRECT_DATABASE_URL` for admin/migration commands. Media uses `config.storage.SupabaseS3Storage`/`SupabaseStorage` when `SUPABASE_URL`/`SUPABASE_STORAGE_BUCKET` are configured, otherwise local filesystem under `backend/media/`. The `/media/<path>` proxy streams files from `default_storage`; `api/image_utils.py` centralizes image format/content-type detection and validation.
- Management commands: `audit_catalog` (read-only data audit), `seed_catalog` (fixture + media via `default_storage`), and `import_catalog` (legacy API import preserving UUIDs/slugs/timestamps and inactive nested products; validates http(s) image URLs, image size/format, non-negative price, and `fake_price > price`; supports `--dry-run`, `--skip-images`). Live source currently at `https://losvarelaadmin.pythonanywhere.com` (plain JSON lists).
- CORS allows `http://localhost:3000` and `https://los-varela.vercel.app` (plus env list); `ALLOWED_HOSTS` includes local hosts, legacy PythonAnywhere host, and auto-added Vercel hostnames. Keep in sync with deployment.
- Deployment/upgrade docs: `backend/UPGRADE_PLAN.md`, `backend/docs/README.md`, `backend/docs/VERCEL_SUPABASE_DEPLOYMENT.md`, `backend/docs/CATALOG_MIGRATION.md`, `backend/docs/API_SECURITY.md`, `backend/docs/API_VERSIONING.md`, and `backend/.env.example`. Vercel backend project `los-varela-api` exists (`backend/` root); Supabase project `los-varela` exists (`qgndaeiibdzjvlejchkk`, `us-east-1`); storage bucket/credentials, env vars, data import, and deployment remain pending.

## Frontend (`frontend/`)

Use **bun** (lockfile `bun.lock`):
```bash
cd frontend
bun install
bun run dev      # Vite dev server on port 3000
bun run build    # Nitro build into .output/
node .output/server/index.mjs   # run production build
bun run check    # biome check (lint + format + import organization)
bun run lint     # biome lint
bun run format   # biome format (does not write; add --write to apply)
bunx tsc --noEmit # TypeScript type-check
```

Key facts:
- File-based routing in `src/routes`; root layout `src/routes/__root.tsx`. `src/routeTree.gen.ts` is generated by the Vite/TanStack plugin — never hand-edit (read-only in `.vscode`, excluded from Biome).
- `bun run generate-routes` is just an alias for `vite build`; routes regenerate during dev/build.
- Router created in `src/router.tsx` via `getRouter()`; TanStack Query SSR wiring is in `src/integrations/tanstack-query/root-provider.tsx`, query client passed via router context (`MyRouterContext` in `__root.tsx`).
- Stack in use: TanStack Query for server state, TanStack Router for routes/search params, **Zustand 5.1.1** for client/global state (installed; cart/user/admin stores with `persist` + dev-only `devtools`), Zod + TanStack Form for validation/forms, shadcn/ui + Tailwind v4 for UI, Biome for lint/format. See `CONTEXT.md` and `frontend/README.md`.
- Admin panel `/admin`: TanStack Form password gate validated server-side against `ADMIN_PASSWORD`; persisted HMAC session token in Zustand (`los-varela-admin`); product/category CRUD uses token-protected server functions that call backend `/api/v1/` routes and send the server-only `BACKEND_API_KEY` as `X-API-Key`, plus TanStack Query invalidation. This is the only admin UI (Django admin removed). Product validation enforces `fake_price > price` when present, images are restricted to JPEG/PNG/WebP/GIF/AVIF up to 4 MB, and category deletion is disabled with explanatory copy while products exist (matching backend `PROTECT`/409). See `frontend/README.md`.
- Mobile-first: the app targets mobile devices with a bottom mobile navbar; main pages are home, products, categories, and cart. The cart nav item is always present; badge/count appears when the cart has items. Desktop/PC gets the full editorial storefront experience (sticky header/footer, filter rail, sticky product/cart panels) across public pages; `/admin` is excluded from the desktop redesign.
- Zustand devtools: all three persisted stores use `devtools` middleware enabled only when `import.meta.env.DEV`, sharing connection `Los Varela`. An in-app Zustand panel is registered with TanStack Devtools in `src/integrations/zustand/devtools.tsx`; open the TanStack Devtools button and select the **Zustand** tab. `@redux-devtools/extension` is a devDependency for typing.
- Path aliases: `#/*` is canonical (shadcn aliases); `@/*` also maps to `src/` in `tsconfig.json`; `package.json` imports defines `#/*`.
- Biome covers `src/**`, `.vscode/**`, `index.html`, `vite.config.ts`; ignores `src/routeTree.gen.ts` and `src/styles.css` (tabs, double quotes, organized imports). `bun run check` passes; keep it green.
- shadcn config is `frontend/components.json` (`new-york`, `baseColor: "zinc"` as generator base, aliases `#/components`, `#/lib`); components live in `src/components/ui`. Run the shadcn CLI from `frontend/` with Bun (`bunx shadcn@latest add <component>`); a root `shadcn` devDependency and `opencode.json` shadcn MCP are also available.
- `src/styles.css` implements the Los Varela brand tokens from `DESIGN.md` (`#125441` primary, sage neutrals, `#C89B4B` accent, Fraunces + Manrope, light/dark tokens) plus motion utilities and reduced-motion guardrails; there is no starter demo styling left.
- Accessibility/motion guardrails: one visible `<h1>` per page (including route-level error/not-found states), sequential headings for cards/empty states, skip link with sticky-header scroll margin, semantic landmarks/labels, focus-visible rings, enlarged link targets, SPA route-change focus/announcement, safe cart-clear confirmation focus, full `prefers-reduced-motion` handling, transform-only scroll reveal, and a 44px pause/play control for the brand video (paused by default under reduced motion).
- SEO: `src/lib/seo.ts` builds canonical/Open Graph/Twitter metadata with default `index, follow, max-image-preview:large` robots, WebSite `SearchAction`, homepage `WebPage` JSON-LD, enriched Product/Offer JSON-LD (`slug` SKU, product ID, seller linked to Organization), and sitemap `<lastmod>`/`<image:title>` entries. Product URLs use `/productos/<slug>` with legacy UUID URLs permanently redirected to the slug; product meta titles are capped at 60 characters. Google Fonts is loaded via a `<head>` stylesheet link (no CSS `@import`).
- No frontend automated test runner or test script exists. Verify with `bun run check`, `bunx tsc --noEmit`, `bun run build`, and browser/Playwright smoke checks at 320/390, 768/1024, 1280/1366/1440/1920 widths; see `frontend/README.md` for details.

## Intent Skills (Frontend)

Before editing files for a substantial frontend task, from `frontend/`:
- Run `bunx --no-install --package @tanstack/intent intent list` to see available local skills.
- If a listed skill matches, run `bunx --no-install --package @tanstack/intent intent load <package>#<skill>` before changing files and follow its `SKILL.md`.
- Multiple matches: prefer the most specific local skill for the package/concern; load additional skills only when the task spans several packages/concerns.
- If the repository's installed Intent is unavailable, report the missing dependency instead of downloading a replacement.
