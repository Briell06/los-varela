# Vercel + Supabase Deployment Runbook

Target production topology:

```text
Vercel frontend (los-varela) ── server functions / browser ──▶ Vercel backend (los-varela-api)
                                                                    │
                                             DATABASE_URL (pooled) ─┤──▶ Supabase Postgres (los-varela)
                                             DIRECT_DATABASE_URL ───┤      project ref qgndaeiibdzjvlejchkk (us-east-1)
                                             S3-compatible API ─────┘──▶ Supabase Storage (media bucket)
```

Provisioned resources:

- Supabase project: `los-varela`, id/ref `qgndaeiibdzjvlejchkk`, organization “Briell's projects”, region `us-east-1`, status `ACTIVE_HEALTHY`. Storage bucket `media` was created with `public = true` (verify/edit policies in the Supabase dashboard if needed).
- Vercel backend project: `los-varela-api`, id `prj_wXxQlelX91G5Izwrbfv4GHBIQuco`, team `team_mTNSjmlpz1U8xkrG05RZuDKq`, linked to GitHub `Briell06/los-varela`, root directory `backend`, production branch `master`, framework `django`, region `iad1`, SSO deployment protection disabled (created without an initial deployment).
- Frontend Vercel project remains `los-varela` (`prj_ryjLd0S0oJgfvQYV8ruTcnpUKu7n`), region `iad1`.
- Backend code includes `backend/.vercelignore`, `[tool.vercel] entrypoint = "config.wsgi:application"`, `config.storage.SupabaseS3Storage`, and `manage.py`-based automatic `DIRECT_DATABASE_URL` selection for administrative commands.

### Environment provisioning status

Production is fully configured except for the GitHub migration secret:

- **Database:** custom least-privilege login role `los_varela_app` (no superuser, no RLS bypass) with `CONNECT` on `postgres` and `USAGE, CREATE` on `public`; verified connection through the shared transaction pooler at `aws-2-us-east-1.pooler.supabase.com:6543` using username `los_varela_app.qgndaeiibdzjvlejchkk`. Session/direct port `5432` timed out from the local network, so `DIRECT_DATABASE_URL` currently points at the same transaction-pooler connection; migrations must be verified through it.
- **Vercel backend (`los-varela-api`, production):** `DEBUG=false`, generated `SECRET_KEY`/`BACKEND_API_KEY`, `DATABASE_URL`, `DIRECT_DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_STORAGE_BUCKET=media`, `SUPABASE_SERVICE_ROLE_KEY` (server-only REST storage backend), legacy S3 endpoint/region vars retained, `CORS_ALLOWED_ORIGINS`, `ALLOWED_HOSTS`.
- **Vercel frontend (`los-varela`, production):** `ADMIN_PASSWORD` (newly generated, stored as sensitive env; local copy at `/tmp/opencode/frontend-admin-password.txt` mode 600), `BACKEND_API_KEY` matching backend, `VITE_API_BASE_URL=https://los-varela-api.vercel.app`, `VITE_SITE_URL=https://los-varela.vercel.app`, `VITE_WHATSAPP_PHONE_NUMBER=5356430214`.
- **Storage:** bucket `media` exists with `public=true`; backend uses `SupabaseStorage` REST adapter authenticated with the service-role key when S3 keys are absent. Upload/public-read/delete verified against the live bucket; S3-compatible keys were not needed.
- **Preview:** preview environments remain unset intentionally until a separate Supabase branch/project is configured.

Still required:

- Add `DIRECT_DATABASE_URL` as a GitHub `production` environment secret for the manual migration workflow job (GitHub MCP has no secrets tool and `gh` is not authenticated locally).
- Optional: obtain S3-compatible Storage keys later if we want to switch from REST to S3 auth; current REST storage is tested and working.
- Local env file `/tmp/opencode/backend-secrets.env` (mode 600) holds the DB URLs and service-role key for migration/import commands; do not commit it.

## Runtime requirements

- Python **3.14** pinned in `.python-version` and bounded in `pyproject.toml` (`>=3.14,<3.15`).
- Django **6.1.4**, DRF **3.18.3**, `psycopg[binary]`, `django-storages[s3]`, `dj-database-url`.
- Vercel root directory: `backend/`.
- Vercel detects Django from `manage.py` and `WSGI_APPLICATION` (`config.wsgi:application`).
- No `collectstatic` step: the Django admin and staticfiles app were removed, and API docs load their UI assets from CDNs. User media is never stored on the Vercel filesystem.

## Supabase setup

1. Create or link the Supabase project for production. Use the Supabase MCP server to inspect existing tables before applying migrations; do not run unreviewed destructive SQL.
2. Create a **public-read** storage bucket named `media` (or another name configured through `SUPABASE_STORAGE_BUCKET`). Product/category images are public storefront assets; writes use server-side storage credentials only.
3. Storage credentials: either generate S3-compatible keys in Supabase Storage settings or configure the server-only `SUPABASE_SERVICE_ROLE_KEY` for the REST storage backend (`config.storage.SupabaseStorage`). The current deployment uses the REST/service-role path because S3 keys were not provisioned. Never expose the service-role key to browsers or logs.
4. Collect connection strings from the project's **Connect** dialog:
   - Runtime (`DATABASE_URL`): **transaction pooler**, port `6543` on the Supabase pooler host (`*.pooler.supabase.com`). Suitable for Vercel serverless functions.
   - Migrations/admin (`DIRECT_DATABASE_URL`): direct connection (`db.<project-ref>.supabase.co:5432`) or **session pooler**, port `5432`, if the runner only has IPv4 connectivity.
5. Include `sslmode=require` in connection URLs if Supabase does not add it automatically.
6. Place the project in a region close to the Vercel Functions region to reduce query latency.

### Django Postgres configuration notes

Production settings (`config/settings.py`) already implement:

- `DATABASE_URL` for request handling, parsed with `dj-database-url`, using:
  - `CONN_MAX_AGE = 0` (no long-lived connections per serverless instance).
  - `DISABLE_SERVER_SIDE_CURSORS = True` (transaction pooling does not support server-side cursors).
  - psycopg3 prepared statements disabled via `OPTIONS = {"prepare_threshold": None}` for PgBouncer transaction pooling.
- `DIRECT_DATABASE_URL` for administrative management commands (`migrate`, `makemigrations`, `showmigrations`, `import_catalog`, `seed_catalog`, `audit_catalog`, `loaddata`, `dumpdata`, `dbshell`, `flush`); falls back to `DATABASE_URL` when unset.
- SQLite and local filesystem media remain the local development defaults when `DATABASE_URL`/Supabase storage variables are unset.

## Environment variables

Never commit secrets. Configure these in Vercel (scoped per environment) and GitHub Actions secrets for CI.

### Backend (Vercel project)

| Variable | Notes |
| --- | --- |
| `DEBUG` | `false` in Preview/Production; `true` only for local development. |
| `SECRET_KEY` | Required when `DEBUG=false`. |
| `ALLOWED_HOSTS` | Comma-separated custom domains plus auto-added Vercel hostnames (`VERCEL_URL`, production domain). |
| `CSRF_TRUSTED_ORIGINS` | Comma-separated HTTPS origins, including the backend Vercel URLs as needed. |
| `CORS_ALLOWED_ORIGINS` | Storefront origins, e.g. `https://los-varela.vercel.app` and any custom frontend domain. |
| `DATABASE_URL` | Supabase transaction-pooler URL (runtime). |
| `DIRECT_DATABASE_URL` | Supabase direct/session URL for migrations and management commands. CI only if migrations run in CI. |
| `SUPABASE_URL` | Project URL, e.g. `https://<project-ref>.supabase.co`. |
| `SUPABASE_STORAGE_BUCKET` | `media` (or configured bucket). |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only Supabase service-role key used by the REST storage backend when S3 keys are not configured. High-privilege secret; never expose to browser or logs. |
| `SUPABASE_S3_ENDPOINT` | Optional S3 endpoint (kept for potential S3 auth switch). |
| `SUPABASE_S3_REGION` | Optional S3 region (kept for potential S3 auth switch). |
| `SUPABASE_S3_ACCESS_KEY_ID` | Optional; only needed if using S3-compatible storage auth instead of REST/service-role. |
| `SUPABASE_S3_SECRET_ACCESS_KEY` | Optional; only needed if using S3-compatible storage auth instead of REST/service-role. |
| `BACKEND_API_KEY` | Shared server-to-server key for writes and `include_inactive` (see [`API_SECURITY.md`](API_SECURITY.md)). |
| `MAX_IMAGE_UPLOAD_BYTES` | Optional max image upload size in bytes (default `4194304` = 4 MB). Keep under Vercel's request body limit. |
| `THROTTLE_PUBLIC_READ_RATE` | Optional DRF public read throttle rate (default `600/min`). Per-instance on serverless; add Vercel Firewall/WAF rules for global limits. |
| `THROTTLE_API_WRITE_RATE` | Optional DRF protected/API-key write throttle rate (default `60/min`). |

Settings should derive `MEDIA_URL` for public bucket URLs from `SUPABASE_URL` + bucket (for example `https://<project-ref>.supabase.co/storage/v1/object/public/<bucket>/`), with `django-storages` S3 storage using path-style addressing (`force_path_style=True`/`AWS_S3_ADDRESSING_STYLE="path"` as appropriate for the installed version).

### Frontend (Vercel project)

| Variable | Notes |
| --- | --- |
| `VITE_API_BASE_URL` | Production URL of the backend Vercel deployment. |
| `BACKEND_API_KEY` | Server-only secret (not `VITE_` prefixed); used by admin server functions to send `X-API-Key`. |
| `ADMIN_PASSWORD` | Existing frontend admin gate; unchanged. |

## Vercel project configuration

- Set the project root directory to `backend/`.
- Confirm the build installs from the locked dependency manifest; no `collectstatic`/static build step is required (Django admin is removed).
- Keep the function region near the Supabase project region.
- Configure Vercel Firewall/WAF rate limiting for global request limits (DRF throttling counters are per serverless instance).
- Exclude local-only and unneeded files from the function bundle (`.venv`, `db.sqlite3`, local `media/`, tests, fixtures if not needed at runtime) to stay well under the 500 MB uncompressed Python bundle limit. Remember `seed`/import assets may still be needed if management commands run inside the deployment; otherwise run them from CI/local with network access to Supabase.
- Vercel preview deployments should not write to the production database by default. Use a separate Supabase project/branch or restrict preview writes until the database strategy is confirmed.

## Backend CI and migrations

`.github/workflows/backend-ci.yml` runs:

- Ruff lint/format check, Django system checks, `makemigrations --check --dry-run`, production-like `check --deploy`.
- SQLite test suite with coverage threshold (80%).
- PostgreSQL 16 test suite service container to catch Postgres behavior differences.
- Manual (`workflow_dispatch`) `migrate-production` job against `DIRECT_DATABASE_URL` secret in the `production` GitHub environment.

- Run `python manage.py audit_catalog` before migrations; migration `0004` fails loudly if any product has `fake_price <= price`.
- Run `python manage.py migrate --noinput` from GitHub Actions (or an operator machine) with `DIRECT_DATABASE_URL`; gate production promotion on migration success.
- Do not run migrations in `vercel.json` build steps or in request handlers.
- Run the one-time catalog import described in [`CATALOG_MIGRATION.md`](CATALOG_MIGRATION.md) before switching traffic.
- `seed_catalog`/`import_catalog` write images through Django's configured `default_storage` backend, not local filesystem paths.
- Keep the seed command idempotent and safe to run manually/from CI.

## Frontend coordination

- Update the frontend production/preview environment to point `VITE_API_BASE_URL` to the backend Vercel deployment.
- Add `BACKEND_API_KEY` to the frontend server environment and send it from admin server functions as `X-API-Key`.
- Confirm browser CORS requests only need public read access; admin writes originate server-side, so the API key must never reach browser code or `VITE_` variables.
- Update CORS/CSRF allowlists for all production and preview frontend origins that need access.

## Cutover checklist

1. Provision Supabase database and `media` bucket; configure storage credentials and public read for the bucket.
2. Run `audit_catalog`, then run migrations against Supabase using the direct/session URL.
3. Run catalog import dry-run, then import; verify counts, UUIDs, slugs, prices, inactive records, and image URLs.
4. Deploy the backend to a Vercel preview with production-like env values (or dedicated preview services); smoke-test:
   - `/api/v1/products/` and `/api/v1/categories/` pagination, filters, search, ordering (and legacy aliases if still present)
   - product/category detail and public image URLs from Supabase Storage (streamed media proxy)
   - unauthorized write rejection and authorized CRUD with `X-API-Key`
   - admin `include_inactive=true` access
   - category deletion returns 409 while products exist; fake_price <= price returns 400
   - `/admin/` returns 404 and OpenAPI schema documents only `/api/v1/` paths
5. Deploy production backend; run smoke checks through the Vercel URL.
6. Update frontend env (`VITE_API_BASE_URL`, `BACKEND_API_KEY`), deploy frontend, verify storefront and `/admin` CRUD (frontend clients call `/api/v1/`).
7. Monitor Vercel function logs, Supabase database/storage logs, and error rates.
8. After the rollback window, retire Render (`render.yaml`, Gunicorn, start command) and stop relying on the PythonAnywhere source API.

## Rollback

- Keep the source API and Render configuration available until production smoke tests and the rollback window complete.
- Because Supabase is the new source of truth after import, rolling back to the old backend after new writes would lose changes; pause writes or re-export/reconcile if a rollback is required.
- Database migrations should be reversible where practical; never run destructive schema changes without a backup/snapshot.
- Keep the imported catalog report and source counts so the import can be rerun into a fresh Supabase database if needed.
