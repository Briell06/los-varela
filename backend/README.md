# Los Varela — Backend

Django 6.1 + Django REST Framework 3.18 API with a Django admin for catalog management. Project-wide context and roadmap are in [`../CONTEXT.md`](../CONTEXT.md).

## Upgrade and Deployment Docs

- [`UPGRADE_PLAN.md`](UPGRADE_PLAN.md) — phased upgrade plan, decisions, and implementation status
- [`docs/README.md`](docs/README.md) — index of deployment, migration, and security docs
- [`docs/VERCEL_SUPABASE_DEPLOYMENT.md`](docs/VERCEL_SUPABASE_DEPLOYMENT.md) — Supabase/Vercel setup, environment variables, and cutover runbook
- [`docs/CATALOG_MIGRATION.md`](docs/CATALOG_MIGRATION.md) — importing the live catalog from PythonAnywhere
- [`docs/API_SECURITY.md`](docs/API_SECURITY.md) — admin API key and public/protected endpoint contract

## Setup

Requires Python 3.14 (bounded in `pyproject.toml`). Dependencies are managed with **uv** in `pyproject.toml`/`uv.lock`; `requirements.txt` is a generated export for pip-based environments.

```bash
cd backend
uv sync
uv run python manage.py migrate
uv run python manage.py createsuperuser   # for /admin/
uv run python manage.py runserver
```

The API runs at `http://localhost:8000`; admin at `http://localhost:8000/admin/`; OpenAPI schema at `/api/schema/`, Swagger docs at `/api/docs/`, and ReDoc at `/api/redoc/`.

### Environment

Local development defaults work without configuration: SQLite at `backend/db.sqlite3`, local media under `backend/media/`, and `DEBUG=True`.

- `DATABASE_URL` — runtime database URL (Supabase transaction pooler in production).
- `DIRECT_DATABASE_URL` — direct/session connection used automatically by management commands such as `migrate`, `showmigrations`, `import_catalog`, and `seed_catalog`; falls back to `DATABASE_URL`.
- `DEBUG` (`false` in production), `SECRET_KEY` (required when `DEBUG=false`), `ALLOWED_HOSTS`, `CSRF_TRUSTED_ORIGINS`, `CORS_ALLOWED_ORIGINS`.
- `BACKEND_API_KEY` — shared server-to-server key for writes and `include_inactive=true` (see [`docs/API_SECURITY.md`](docs/API_SECURITY.md)).
- Supabase Storage: `SUPABASE_URL`, `SUPABASE_STORAGE_BUCKET`, plus either S3-compatible credentials (`SUPABASE_S3_ENDPOINT`, `SUPABASE_S3_REGION`, `SUPABASE_S3_ACCESS_KEY_ID`, `SUPABASE_S3_SECRET_ACCESS_KEY`) or a server-only `SUPABASE_SERVICE_ROLE_KEY` (REST backend, `config.storage.SupabaseStorage`). When Supabase storage is not configured, local filesystem media is used.

Vercel-specific hostnames (`VERCEL_URL`, `VERCEL_PROJECT_PRODUCTION_URL`) are added automatically to allowed/CSRF origins. See [`docs/VERCEL_SUPABASE_DEPLOYMENT.md`](docs/VERCEL_SUPABASE_DEPLOYMENT.md) for the full variable list.

## Apps and Models

- `config/` — environment-driven settings, storage backend (`config/storage.py`), root URLs, WSGI/ASGI.
- `api/` — domain models, admin, serializers, filters, authentication/permissions, viewsets, URLs, management commands.
- `Category`: UUID PK, `title`, `image`, `is_active`, timestamps; active title index.
- `Product`: UUID PK, `title`, unique `slug`, `description`, `price` (non-negative constraint), optional `fake_price`, `image`, FK `category`, `is_active`, timestamps; active/category/price indexes.
- Images upload to `category_images/` and `product_images/`; production stores them in Supabase Storage using public storage URLs. Local development serves media from `backend/media/`.
- Dependencies include `django-filter==26.2`, `django-storages[s3]`, `psycopg[binary]`, and `drf-spectacular`.

Admin labels and validation messages are Spanish (Mexico) (`LANGUAGE_CODE = "es-mx"`). Product slugs are prepopulated from title in admin.

## API

Base URL `/` with DRF router:

| Endpoint | Methods | Notes |
| --- | --- | --- |
| `/categories/` | CRUD (ModelViewSet) | Lists active categories ordered by title; paginated. Products are not nested; fetch them with `/products/?category=<uuid>`. |
| `/products/` | CRUD (ModelViewSet) | Lists active products, supports filtering, search, ordering, and pagination. |
| `/api/schema/` | GET | OpenAPI schema (`drf-spectacular`). |
| `/api/docs/` | GET | Swagger UI. |
| `/api/redoc/` | GET | ReDoc UI. |
| `/admin/` | — | Django admin for catalog operators. |

### Authentication and permissions

- Public `GET` requests for active categories/products need no authentication.
- Writes (`POST`/`PUT`/`PATCH`/`DELETE`) and any request with `include_inactive=true` require `X-API-Key: <BACKEND_API_KEY>`. Missing/invalid keys return HTTP 401. Django admin continues to use session auth.
- Set `BACKEND_API_KEY` on the backend and as a server-only secret on the frontend admin server functions. See [`docs/API_SECURITY.md`](docs/API_SECURITY.md).

Serializers:
- `ProductSerializer` exposes `id`, `title`, `fake_price`, `price`, `category` (read-only title string), `category_id` (writable category UUID), `image`, `is_active`, `slug`, `description`, `created_at`, `updated_at`; id/timestamps are read-only.
- `CategorySerializer` exposes category fields only (`id`, `title`, `image`, `is_active`, `created_at`, `updated_at`); id/timestamps are read-only.

`REST_FRAMEWORK` configures:
- `COERCE_DECIMAL_TO_STRING: False` — prices are JSON numbers.
- `PageNumberPagination` with `PAGE_SIZE = 12` — list responses use the `count`, `next`, `previous`, `results` envelope and accept `?page=<n>`.
- `DjangoFilterBackend`, `AccentInsensitiveSearchFilter`, and `OrderingFilter` as default filter backends.
- `ApiKeyAuthentication` and `IsPublicReadOrApiKey` as defaults.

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
/products/?category=<category-uuid>&min_price=100&max_price=500&ordering=price
/products/?search=camisa&ordering=-created_at&page=2
```

## Management Commands

- `seed_catalog` — loads the bundled fixture and media (through `default_storage`) when the catalog is empty; safe to run repeatedly.
- `import_catalog` — imports categories/products/images from the legacy API (`https://losvarelaadmin.pythonanywhere.com` by default), preserving UUIDs, slugs, timestamps, prices, and inactive records. Supports `--source-url`, `--dry-run`, `--active-only`, `--skip-images`, and `--timeout`. See [`docs/CATALOG_MIGRATION.md`](docs/CATALOG_MIGRATION.md).

```bash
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

API tests live in `api/tests/` and cover pagination, filters, search, ordering, active-only listing, API-key permissions, category listing, admin previews, OpenAPI, seed/import commands, and storage URL generation. CI (`.github/workflows/backend-ci.yml`) runs Ruff, Django checks, migration checks, SQLite tests with coverage, PostgreSQL tests, and a manual production migration job using `DIRECT_DATABASE_URL`.

Run migrations with `uv run python manage.py makemigrations api` after model changes — note the root `.gitignore` ignores `migrations`, so use `git add -f` when committing new migrations.
