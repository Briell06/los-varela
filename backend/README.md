# Los Varela — Backend

Django 6.1 + Django REST Framework 3.18 API for the Los Varela storefront. Catalog management happens through the custom frontend `/admin` panel (the Django admin is intentionally not installed). Project-wide context and roadmap are in [`../CONTEXT.md`](../CONTEXT.md).

## Upgrade and Deployment Docs

- [`UPGRADE_PLAN.md`](UPGRADE_PLAN.md) — phased upgrade plan, decisions, and implementation status
- [`docs/README.md`](docs/README.md) — index of deployment, migration, and security docs
- [`docs/VERCEL_SUPABASE_DEPLOYMENT.md`](docs/VERCEL_SUPABASE_DEPLOYMENT.md) — Supabase/Vercel setup, environment variables, and cutover runbook
- [`docs/CATALOG_MIGRATION.md`](docs/CATALOG_MIGRATION.md) — importing the live catalog from PythonAnywhere
- [`docs/API_SECURITY.md`](docs/API_SECURITY.md) — API key, throttling, and public/protected endpoint contract
- [`docs/API_VERSIONING.md`](docs/API_VERSIONING.md) — `/api/v1/` routes, legacy aliases, and deprecation path

## Setup

Requires Python 3.14 (bounded in `pyproject.toml`). Dependencies are managed with **uv** in `pyproject.toml`/`uv.lock`; `requirements.txt` is a generated export for pip-based environments.

```bash
cd backend
uv sync
uv run python manage.py migrate
uv run python manage.py audit_catalog
uv run python manage.py runserver
```

The API runs at `http://localhost:8000`. Canonical routes are under `/api/v1/`; OpenAPI schema is at `/api/schema/`, Swagger docs at `/api/docs/`, and ReDoc at `/api/redoc/`. Copy [`backend/.env.example`](.env.example) for the full environment variable reference.

### Environment

Local development defaults work without configuration: SQLite at `backend/db.sqlite3`, local media under `backend/media/`, and `DEBUG=True`.

- `DATABASE_URL` — runtime database URL (Supabase transaction pooler in production).
- `DIRECT_DATABASE_URL` — direct/session connection used automatically by management commands such as `migrate`, `showmigrations`, `import_catalog`, `seed_catalog`, and `audit_catalog`; falls back to `DATABASE_URL`.
- `DEBUG` (`false` in production), `SECRET_KEY` (required when `DEBUG=false`), `ALLOWED_HOSTS`, `CSRF_TRUSTED_ORIGINS`, `CORS_ALLOWED_ORIGINS`, `LOG_LEVEL`.
- `BACKEND_API_KEY` — shared server-to-server key for writes and `include_inactive=true` (see [`docs/API_SECURITY.md`](docs/API_SECURITY.md)).
- `MAX_IMAGE_UPLOAD_BYTES` — maximum accepted image size (default `4194304`, 4 MB), enforced by serializers, storage backends, and `import_catalog`.
- `THROTTLE_PUBLIC_READ_RATE` (default `600/min`) and `THROTTLE_API_WRITE_RATE` (default `60/min`) — DRF throttle rates. Counters use Django's default per-process cache on serverless; configure Vercel Firewall/WAF rate limits for global protection.
- Supabase Storage: `SUPABASE_URL`, `SUPABASE_STORAGE_BUCKET`, plus either S3-compatible credentials (`SUPABASE_S3_ENDPOINT`, `SUPABASE_S3_REGION`, `SUPABASE_S3_ACCESS_KEY_ID`, `SUPABASE_S3_SECRET_ACCESS_KEY`) or a server-only `SUPABASE_SERVICE_ROLE_KEY` (REST backend, `config.storage.SupabaseStorage`). When Supabase storage is not configured, local filesystem media is used.

Vercel-specific hostnames (`VERCEL_URL`, `VERCEL_PROJECT_PRODUCTION_URL`) are added automatically to allowed/CSRF origins. See [`docs/VERCEL_SUPABASE_DEPLOYMENT.md`](docs/VERCEL_SUPABASE_DEPLOYMENT.md) for the full variable list.

## Apps and Models

- `config/` — environment-driven settings, storage backend (`config/storage.py`), schema hooks, root URLs, WSGI/ASGI.
- `api/` — domain models, serializers, filters, image utilities/validators, authentication/permissions/throttles, viewsets, URLs, management commands.
- `Category`: UUID PK, `title`, `image`, `is_active`, timestamps; active title index. Product FK uses `on_delete=PROTECT`, so a category can only be deleted after its products are deleted (API returns HTTP 409 otherwise).
- `Product`: UUID PK, `title`, unique `slug`, `description`, `price` (non-negative constraint), optional `fake_price` (constraint: null or strictly greater than `price`), `image`, FK `category`, `is_active`, timestamps; active/category/price indexes.
- Images upload to `category_images/` and `product_images/`; accepted formats are JPEG, PNG, WebP, GIF, and AVIF up to `MAX_IMAGE_UPLOAD_BYTES`. Production stores them in Supabase Storage using public storage URLs. Local development serves media from `backend/media/`; the `/media/<path>` proxy streams from `default_storage` without reading whole files into memory.
- Model/API validation messages are Spanish (Mexico) (`LANGUAGE_CODE = "es-mx"`).

## API

Canonical base URL `/api/v1/` with DRF router (legacy unversioned routes remain temporarily as aliases; see [`docs/API_VERSIONING.md`](docs/API_VERSIONING.md)):

| Endpoint | Methods | Notes |
| --- | --- | --- |
| `/api/v1/categories/` | CRUD (ModelViewSet) | Lists active categories ordered by title; paginated. Products are not nested; fetch them with `/api/v1/products/?category=<uuid>`. |
| `/api/v1/products/` | CRUD (ModelViewSet) | Lists active products, supports filtering, search, ordering, and pagination. |
| `/api/schema/` | GET | OpenAPI schema (`drf-spectacular`); documents `/api/v1/` paths only. |
| `/api/docs/` | GET | Swagger UI. |
| `/api/redoc/` | GET | ReDoc UI. |

There is no `/admin/` route; the Django admin app, templates, static pipeline, and `collectstatic` step were removed.

### Authentication, permissions, and throttling

- Public `GET` requests for active categories/products need no authentication and are throttled by client IP (`public_read`).
- Writes (`POST`/`PUT`/`PATCH`/`DELETE`) and any request with `include_inactive=true` require `X-API-Key: <BACKEND_API_KEY>` and are throttled under `api_write`. Missing, empty-config, or invalid keys (including non-ASCII values) return HTTP 401.
- Exceeding a throttle returns HTTP 429 with `Retry-After`.
- Set `BACKEND_API_KEY` on the backend and as a server-only secret on the frontend admin server functions. See [`docs/API_SECURITY.md`](docs/API_SECURITY.md).

Serializers:
- `ProductSerializer` exposes `id`, `title`, `fake_price`, `price`, `category` (read-only title string), `category_id` (writable category UUID), `image`, `is_active`, `slug`, `description`, `created_at`, `updated_at`; id/timestamps are read-only. Validation rejects `fake_price <= price` (using the combined values on PATCH) and invalid/oversized images.
- `CategorySerializer` exposes category fields only (`id`, `title`, `image`, `is_active`, `created_at`, `updated_at`); id/timestamps are read-only, with the same image validation.

`REST_FRAMEWORK` configures:
- `COERCE_DECIMAL_TO_STRING: False` — prices are JSON numbers.
- `PageNumberPagination` with `PAGE_SIZE = 12` — list responses use the `count`, `next`, `previous`, `results` envelope and accept `?page=<n>`.
- `DjangoFilterBackend`, `AccentInsensitiveSearchFilter`, and `OrderingFilter` as default filter backends.
- `ApiKeyAuthentication`, `IsPublicReadOrApiKey`, and the public-read/API-write throttle classes as defaults.

### Product list query parameters

All product list results are active-only by default (use `include_inactive=true` with the API key for admin catalog access) and can combine these parameters:

| Parameter | Description |
| --- | --- |
| `category` | Category UUID exact match. |
| `slug` | Product slug exact match (used by clean product detail URLs such as `/productos/rolex-submariner`). |
| `min_price` / `max_price` | Inclusive price range (`price >= min_price`, `price <= max_price`). Invalid numbers return HTTP 400. |
| `search` | Case- and accent-insensitive search across product `title`, `description`, and category `title` (e.g. `platano` matches `plátano`; `ñ` is normalized to `n`). Uses a portable SQL expression for SQLite and Postgres. |
| `ordering` | Comma-separated ordering fields; supports `price`, `title`, `created_at`, and `updated_at`, each optionally prefixed with `-`. Defaults to `-updated_at`. |
| `page` | Page number for pagination (12 products per page). |
| `include_inactive` | `true`/`1` includes inactive products (requires `X-API-Key`); category list supports the same parameter. |

Examples:
```text
/api/v1/products/?category=<category-uuid>&min_price=100&max_price=500&ordering=price
/api/v1/products/?search=camisa&ordering=-created_at&page=2
```

## Management Commands

- `audit_catalog` — read-only audit for data violations (`fake_price <= price`, negative prices) plus duplicate category titles and unsafe/empty image paths. Exits non-zero on blocking violations; run before applying constraints/migrations.
- `seed_catalog` — loads the bundled fixture and media (through `default_storage`) when the catalog is empty; safe to run repeatedly.
- `import_catalog` — imports categories/products/images from the legacy API (`https://losvarelaadmin.pythonanywhere.com` by default), preserving UUIDs, slugs, timestamps, prices, and inactive records. Validates image URLs are `http(s)`, enforces the image size/format limit, and rejects `fake_price <= price` or negative prices. Supports `--source-url`, `--dry-run`, `--active-only`, `--skip-images`, `--image-workers`, and `--timeout`. See [`docs/CATALOG_MIGRATION.md`](docs/CATALOG_MIGRATION.md).

```bash
uv run python manage.py audit_catalog
uv run python manage.py import_catalog --dry-run --skip-images
uv run python manage.py import_catalog --source-url https://losvarelaadmin.pythonanywhere.com
```

## Testing and Quality

```bash
cd backend
uv sync --frozen
uv run python manage.py test
uv run coverage run manage.py test && uv run coverage report
uv run ruff check .
uv run ruff format --check .
uv run python manage.py check
uv run python manage.py makemigrations --check --dry-run
```

API tests live in `api/tests/` and cover pagination, filters, search, ordering, active-only listing, API-key permissions (including non-ASCII keys), legacy aliases, throttling, category deletion protection, fake price validation, OpenAPI security, image validation, audit/seed/import commands, streaming media, and storage URL generation. CI (`.github/workflows/backend-ci.yml`) runs Ruff, Django checks, migration checks, SQLite tests with coverage, PostgreSQL tests, and a manual production migration job using `DIRECT_DATABASE_URL`.

Run migrations with `uv run python manage.py makemigrations api` after model changes — note the root `.gitignore` ignores `migrations`, so use `git add -f` when committing new migrations. Migration `0004` fails loudly if existing products violate `fake_price > price`; run `audit_catalog` and fix offenders first.
