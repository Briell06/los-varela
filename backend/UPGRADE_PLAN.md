# Los Varela Backend Upgrade Plan

Status: **implementation in progress — code and local verification complete; Supabase storage credentials, environment variables, data import, and deployment/cutover pending**

This document is the source of truth for the backend modernization work. It covers dependency upgrades, refactors, security hardening, the Supabase/Vercel migration, data import, and verification. Related operational docs live in [`docs/README.md`](docs/README.md).

## Decisions

| Area | Decision |
| --- | --- |
| Python | Keep Python 3.14 (supported by Django 6.1 and Vercel's Python runtime). |
| Django | Upgraded to Django 6.1.4. |
| DRF | Upgraded to DRF 3.18.3. |
| Filters | Kept `django-filter` 26.2 (supports Django 6.1). |
| Hosting | Backend Vercel project `los-varela-api` (`prj_wXxQlelX91G5Izwrbfv4GHBIQuco`, team `team_mTNSjmlpz1U8xkrG05RZuDKq`), root directory `backend`, production branch `master`. |
| Database | Supabase Postgres project `los-varela` (`qgndaeiibdzjvlejchkk`, `us-east-1`). Runtime uses the transaction pooler; migrations use direct/session connection. |
| Media | Supabase Storage through `django-storages` S3-compatible API or REST with server-only `SUPABASE_SERVICE_ROLE_KEY` (`config.storage.SupabaseS3Storage` / `config.storage.SupabaseStorage`; REST is active because S3 keys were not provisioned). |
| Data source | Legacy API `https://losvarelaadmin.pythonanywhere.com`. |
| Write security | `X-API-Key` required for writes and `include_inactive=true`; public active reads remain open. |
| Tooling | Ruff, GitHub Actions CI, coverage, OpenAPI via `drf-spectacular`. |
| Local development | SQLite and local filesystem media remain supported; production uses Supabase. |

## Baseline findings and source inspection

- Original stack: Python 3.14.10, Django 5.2.3, DRF 3.16.0, `django-filter` 26.2, `django-cors-headers` 4.7.0.
- Dependencies were duplicated across `requirements.txt`, `pyproject.toml`, and `uv.lock`; `requirements.txt` included transitive packages and `black` as a runtime dependency.
- The `backend/src/backend` scaffold and `uv_build` config were unused and removed.
- `api/admin.py` called `format_html()` without arguments (removed in Django 6.0); fixed with argument-based `format_html()` and an empty-image guard.
- Both viewsets duplicated `include_inactive` handling; extracted into shared query helpers/permission handling.
- Media was served unconditionally by Django; production now uses Supabase Storage and local serving is DEBUG-only.
- Live source API inspection (`2026-12-26`) found:
  - `/categories/` and `/products/` return plain JSON arrays (not DRF paginated envelopes).
  - Categories embed nested `products`, including inactive products that `/products/` omits.
  - Products have `category` title strings but no `category_id`; the importer resolves categories by UUID from nested records or by title.
  - Live counts: 10 categories, 213 products (132 active, 81 inactive only present under categories).

## Phase 0 — Baseline and source inspection

- [x] Run the current test suite and record the baseline result.
- [x] Capture representative API responses for products, categories, filters, search, ordering, pagination, and inactive access.
- [x] Inspect `https://losvarelaadmin.pythonanywhere.com` (plain lists, nested inactive products, title-only category references).
- [x] Provision the Supabase project (`los-varela`, `us-east-1`, status `ACTIVE_HEALTHY`).
- [x] Create the public Supabase Storage bucket `media`.
- [x] Create low-privilege DB role `los_varela_app`, verified transaction-pooler connection, and set `DATABASE_URL`/`DIRECT_DATABASE_URL` in Vercel production (local copy `/tmp/opencode/backend-secrets.env`).
- [x] Configure Supabase Storage access with server-only `SUPABASE_SERVICE_ROLE_KEY` and implemented/tested REST storage backend (`config.storage.SupabaseStorage`); live upload/public-read/delete verified. S3 keys not needed.
- [x] Set non-secret backend Vercel env vars plus generated `SECRET_KEY`/`BACKEND_API_KEY` (matching frontend key), and frontend `VITE_API_BASE_URL`/`VITE_SITE_URL`/`VITE_WHATSAPP_PHONE_NUMBER`/`ADMIN_PASSWORD` (generated; local copy mode 600 at `/tmp/opencode/frontend-admin-password.txt`).
- [ ] Add `DIRECT_DATABASE_URL` as GitHub `production` environment secret (blocked: GitHub MCP lacks secrets API and `gh` is unauthenticated).

## Phase 1 — Dependencies and tooling

- [x] Make `pyproject.toml` + `uv.lock` the dependency source of truth.
- [x] Remove unused `src/backend` scaffold/package build config.
- [x] Keep only direct runtime dependencies; add `psycopg[binary]`, `django-storages[s3]`, `drf-spectacular`.
- [x] Move dev tools (`ruff`, `coverage`) to a dev dependency group; remove `black` from runtime dependencies.
- [x] Upgrade Django → 6.1.4, DRF → 3.18.3, and remaining packages to current compatible releases.
- [x] Add Ruff config and formatting; keep `requirements.txt` as a generated uv export.
- [x] Review DRF 3.18 changes and keep behavior compatible.

## Phase 2 — Django 6 compatibility and settings

- [x] Fix `api/admin.py` image previews with argument-based `format_html()` and empty-image guard.
- [x] Run with `python -Wd` and clear deprecation warnings.
- [x] Remove Django admin in Phase 6 (admin app, `api/admin.py`, `/admin/` route, admin static/collectstatic pipeline).
- [x] Refactor `config/settings.py` for environment-driven settings:
  - [x] `DATABASE_URL` runtime and `DIRECT_DATABASE_URL` for administrative commands; Postgres cursor/prepared-statement settings for transaction pooling.
  - [x] Supabase Storage via `STORAGES` / `config.storage.SupabaseS3Storage`; local filesystem fallback.
  - [x] Required `SECRET_KEY` when `DEBUG=False`; production HTTPS/cookie/HSTS/security settings.
  - [x] Env-driven hosts/CORS/CSRF plus automatic Vercel hostnames.
  - [x] Static files via `collectstatic`; media serving local DEBUG-only.
  - [x] Console logging.
- [x] Remove Render-specific `render.yaml`/Gunicorn/WhiteNoise configuration.
- [x] Refactor `seed_catalog` to write images through `default_storage`.

## Phase 3 — Backend refactor and catalog import

- [x] Models: active queryset, indexes, non-negative price constraint, safe admin previews.
- [x] Generated and applied migration `api/migrations/0003_add_model_indexes_and_price_constraint.py`.
- [x] Serializers: `api/serializer.py` → `api/serializers.py`; preserved response contract; read-only generated fields.
- [x] ViewSets: shared `ActiveQuerysetMixin`; routes/pagination/filters/search/ordering preserved.
- [x] Filters: cleaned accent-insensitive helpers; SQLite/Postgres-compatible SQL validation (Postgres tested via CI/service locally when available; tests currently run on SQLite in local env).
- [x] Admin: `is_active` filters, valid image previews, Spanish labels/prepopulated slug preserved.
- [x] `import_catalog` management command implemented with dry-run, image storage, inactive nested product recovery, title-based category resolution, and idempotent updates.
- [x] Live dry-run against source (`--dry-run --skip-images`) succeeded: 10 categories, 213 products (81 inactive).
- [x] Test suite split into `api/tests/` including products, categories, auth, commands, schema, storage (later expanded in Phase 6; 91 tests, ~84% coverage).
- [ ] Run full import against Supabase and verify records/images (pending DB/storage credentials).

## Phase 4 — Write protection and API key

- [x] Add `ApiKeyAuthentication`/`IsPublicReadOrApiKey` with `X-API-Key` and timing-safe comparison.
- [x] Protect writes and `include_inactive=true`; public active reads remain open.
- [x] Fail closed when `BACKEND_API_KEY` is missing/empty.
- [x] Update frontend admin server functions and shared server API client to send `X-API-Key`.
- [x] Add auth tests for public reads, rejected writes/inactive reads, valid key CRUD, and missing server key.
- [ ] Configure matching `BACKEND_API_KEY` in backend and frontend Vercel environments.

## Phase 5 — CI, OpenAPI, deployment, and cutover

- [x] Add `.github/workflows/backend-ci.yml` with Ruff, Django checks, migration check, SQLite tests + coverage, PostgreSQL tests, and manual production migration job using `DIRECT_DATABASE_URL`.
- [x] Add `drf-spectacular` schema/docs endpoints (`/api/schema/`, `/api/docs/`, `/api/redoc/`) and tests.
- [x] Add `backend/.vercelignore` and `[tool.vercel]` entrypoint configuration.
- [x] Create Vercel project `los-varela-api` linked to `Briell06/los-varela`, root `backend`, production branch `master`; set framework `django`, region `iad1`, disable SSO deployment protection.
- [x] Set backend production env vars `DEBUG=false`, generated `SECRET_KEY`/`BACKEND_API_KEY`, Supabase URL/bucket/endpoint/region, `CORS_ALLOWED_ORIGINS`, `ALLOWED_HOSTS`; set matching frontend `BACKEND_API_KEY`.
- [x] Add `DATABASE_URL`/`DIRECT_DATABASE_URL` and Supabase Storage credentials (`SUPABASE_SERVICE_ROLE_KEY` REST backend) to Vercel backend.
- [ ] Add `DIRECT_DATABASE_URL` to GitHub `production` environment secrets (manual GitHub dashboard step; not available via GitHub MCP here).
- [x] Update frontend `VITE_API_BASE_URL` to the backend Vercel URL and configure frontend `ADMIN_PASSWORD`/`BACKEND_API_KEY`/`VITE_SITE_URL`/`VITE_WHATSAPP_PHONE_NUMBER`.
- [ ] Apply migrations to Supabase and run `import_catalog` (including images) against the live source; verify counts/UUIDs/prices/images.
- [ ] Deploy Vercel preview and smoke-test all endpoints/admin flows.
- [ ] Cut over frontend to the backend Vercel URL; verify storefront/admin; retire PythonAnywhere/Render references after rollback window.
- [x] Update `backend/README.md`, `backend/UPGRADE_PLAN.md`, and backend docs; update project-level context docs as part of rollout.

## Phase 6 — Hardening, API v1, and data integrity

- [x] Performance: shared image utilities/validators; 4 MB upload limit (`MAX_IMAGE_UPLOAD_BYTES`); bounded storage reads; streaming `/media/<path>` proxy (and streaming Supabase `_open`); import image size/format validation.
- [x] Security: API key comparison over UTF-8 bytes (non-ASCII → 401); OpenAPI public reads no longer require `ApiKeyAuth`; Django admin app/route/static pipeline removed; DRF throttling (`public_read` 600/min, `api_write` 60/min) with `429` tests; import image URL scheme validation; `backend/.env.example`.
- [x] API versioning: canonical `/api/v1/` routes; legacy root aliases temporary; schema preprocessing hides legacy paths; frontend server API clients updated to `/api/v1/`.
- [x] Data integrity: `fake_price` must be null or `> price` (model constraint, serializer, import validation, migration `0004` audit pre-check, `audit_catalog` command); `Product.category` `on_delete=PROTECT` with HTTP 409 on delete; frontend admin cross-field validation, image copy sync, and disabled category delete while products exist.
- [x] Tests expanded to 91 (coverage ~84%); docs updated (`API_SECURITY.md`, `API_VERSIONING.md`, `CATALOG_MIGRATION.md`, `VERCEL_SUPABASE_DEPLOYMENT.md`, `README.md`, `CONTEXT.md`, `AGENTS.md`, `frontend/README.md`).
- [ ] Run `audit_catalog` and apply migration `0004` against production Supabase; verify category delete protection and `fake_price` validation on deployed frontend.

## Verification commands

Run from `backend/`:

```bash
uv sync --frozen
uv run python -Wd manage.py test
uv run python manage.py check
uv run python manage.py makemigrations --check --dry-run
uv run python manage.py audit_catalog
uv run ruff check .
uv run ruff format --check .
DEBUG=false SECRET_KEY=... uv run python manage.py check --deploy
```

Postgres/Supabase verification still required:

- Migrate a fresh database using the direct/session URL.
- Run importer dry-run, then import, and compare counts/prices/UUIDs with the source.
- Confirm category/product images load from Supabase Storage public URLs.
- Test filters/search/ordering/pagination on Postgres.

## Risks and rollback

- **Dependency upgrade risk:** dependency/refactor commits are separate; fallback is Django 5.2.20 LTS if a blocker appears (none currently).
- **Vercel filesystem limits:** no persistent local storage in production; `/tmp` is ephemeral; use Supabase DB/Storage.
- **Serverless Postgres connections:** runtime uses pooled URL with no prepared statements/server-side cursors; migrations use direct/session URL.
- **Cutover risk:** source API remains available until verification; keep an export/import report until rollback window ends.
- **API key rollout:** deploy backend/frontend with matching `BACKEND_API_KEY`; preview environments need isolated keys/data.
