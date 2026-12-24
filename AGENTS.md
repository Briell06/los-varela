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
- `backend/` — Django 5.2 + DRF API (SQLite by default)
- `frontend/` — TanStack Start (React 19, Vite, Nitro) storefront

The root `package.json`/`package-lock.json` only provide the `shadcn` CLI devDependency; app dependencies live in `frontend/` and use Bun.

## Critical Git Gotcha

The root `.gitignore` is broad boilerplate that excludes `*.json`, `*.toml`, `migrations`, `media`, and `static`. Since nothing is tracked yet, `git add -A` silently omits essential files such as:
- root `package.json`, `package-lock.json`, `opencode.json`
- `frontend/package.json`, `frontend/tsconfig.json`, `frontend/biome.json`, `frontend/components.json`, `.cta.json`, `.vscode/`
- `backend/api/migrations/*` (new migrations never appear in `git status`)
- any new `pyproject.toml` / `*.json` config

Use explicit `git add -f` for these files when staging, or clean up the ignore rules first. Ignore rules were consolidated into the root `.gitignore`; there is no `frontend/.gitignore`.

## Backend (`backend/`)

Setup and run (Python 3.14 installed; deps in `requirements.txt`):
```bash
cd backend
uv pip install -r requirements.txt   # or pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
python manage.py test                # API tests in api/tests.py
```

Key facts:
- Apps: `config` (settings/urls/wsgi) + `api`. `manage.py` sets `DJANGO_SETTINGS_MODULE=config.settings`.
- Routes from `api.urls` mount at root: DRF router serves `/categories/`, `/products/`; Django admin is `/admin/`.
- `Category` and `Product` use UUID PKs, `is_active` soft-hiding, Spanish admin/model labels (`es-mx`), images under `media/`. `Product` has `price` and optional compare-at `fake_price`.
- `ProductSerializer.category` is a read-only `StringRelatedField` returning the category title (not UUID) and `category_id` accepts/returns the category UUID; `CategorySerializer` returns category fields only (no nested products — fetch category products with `/products/?category=<uuid>`). Decimals are returned as numbers (`COERCE_DECIMAL_TO_STRING: False`).
- Product list supports `category` (UUID), `min_price`/`max_price`, `search` (title, description, category title), `ordering` (`price`, `title`, `created_at`, `updated_at`), and `page` pagination (12/page, DRF `PageNumberPagination`). Uses `django-filter` + DRF `SearchFilter`/`OrderingFilter`; see `backend/README.md`.
- API tests exist in `api/tests.py`; auth/permissions are still not configured. ModelViewSets currently allow public writes — restrict before public exposure.
- DB uses `dj_database_url`: `DATABASE_URL` overrides `backend/db.sqlite3`.
- CORS allows `http://localhost:3000` and `https://los-varela.vercel.app`; `ALLOWED_HOSTS` includes `losvarelaadmin.pythonanywhere.com`. Keep in sync with deployment.
- Dependencies are listed in `requirements.txt` and `pyproject.toml`/`uv.lock` (including `django-filter==26.2`).

## Frontend (`frontend/`)

Use **bun** (lockfile `bun.lock`):
```bash
cd frontend
bun install
bun run dev      # Vite dev server on port 3000
bun run build    # Nitro build into .output/
node .output/server/index.mjs   # run production build
bun run check    # biome check/fix diagnostics (currently fails on scaffold formatting)
bun run lint     # biome lint
bun run format   # biome format (does not write; add --write to apply)
```

Key facts:
- File-based routing in `src/routes`; root layout `src/routes/__root.tsx`. `src/routeTree.gen.ts` is generated by the Vite/TanStack plugin — never hand-edit (read-only in `.vscode`, excluded from Biome).
- `bun run generate-routes` is just an alias for `vite build`; routes regenerate during dev/build.
- Router created in `src/router.tsx` via `getRouter()`; TanStack Query SSR wiring is in `src/integrations/tanstack-query/root-provider.tsx`, query client passed via router context (`MyRouterContext` in `__root.tsx`).
- Planned/required stack: TanStack Query for server state, TanStack Router for routes/search params, **Zustand** for client/global state (not installed yet — add with bun), Zod for validation (installed), shadcn/ui + Tailwind v4 for UI, Biome for lint/format. See `CONTEXT.md`.
- Admin panel `/admin`: TanStack Form password gate validated server-side against `ADMIN_PASSWORD`; persisted HMAC session token in Zustand (`los-varela-admin`); product/category CRUD uses token-protected server functions and TanStack Query invalidation. See `frontend/README.md`.
- Mobile-first: the app is mainly for mobile devices with a bottom mobile navbar. Main pages: landing, products, categories, cart. Cart nav item is always present; badge/count appears when the cart has items. PC/desktop gets a simple (secondary) UI.
- Path aliases: `#/*` is canonical (shadcn aliases); `@/*` also maps to `src/` in `tsconfig.json`; `package.json` imports defines `#/*`.
- Biome covers `src/**`, `.vscode/**`, `index.html`, `vite.config.ts`; ignores `src/routeTree.gen.ts` and `src/styles.css` (tabs, double quotes, organized imports).
- shadcn config is `frontend/components.json` (`new-york`, zinc base currently, aliases `#/components`, `#/lib`); components live in `src/components/ui`. Run shadcn CLI from `frontend/` (e.g. `pnpm dlx shadcn@latest add <component>` per `.cursorrules`/README); a root `shadcn` devDependency and `opencode.json` shadcn MCP are also available.
- `src/styles.css` still has starter demo styling and a black/zinc shadcn palette; replace with the green tokens in `DESIGN.md` (`#125441` primary) when building UI.
- No frontend test suite or test script exists.

## Intent Skills (Frontend)

Before editing files for a substantial frontend task, from `frontend/`:
- Run `bunx --no-install --package @tanstack/intent intent list` to see available local skills.
- If a listed skill matches, run `bunx --no-install --package @tanstack/intent intent load <package>#<skill>` before changing files and follow its `SKILL.md`.
- Multiple matches: prefer the most specific local skill for the package/concern; load additional skills only when the task spans several packages/concerns.
- If the repository's installed Intent is unavailable, report the missing dependency instead of downloading a replacement.
