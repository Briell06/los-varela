# Catalog Migration Runbook

Source of truth for the current catalog: **`https://losvarelaadmin.pythonanywhere.com`**.

Target: Supabase Postgres project `los-varela` (`qgndaeiibdzjvlejchkk`, `us-east-1`) + Supabase Storage bucket `media`.

The storefront does not store catalog data itself; it reads from the backend API. The migration reads from the API currently serving `https://los-varela.vercel.app` and writes to the new Supabase-backed backend.

## Observed live source behavior (2026-12-26)

- `/categories/` and `/products/` return **plain JSON arrays**, not DRF pagination envelopes (`count`/`next`/`results`).
- `/categories/` embeds each category's `products`, including **inactive** products. `/products/` returns only active products and omits those inactive records.
- Product objects expose `category` as a **title string** but no `category_id`; category objects expose `id`.
- Source counts at inspection time: **10 categories**, **213 products** (132 active; 81 inactive only available inside category responses).
- Image URLs are absolute under `https://losvarelaadmin.pythonanywhere.com/media/`.
- The source API is publicly readable for GET requests.

The importer handles both plain arrays and paginated envelopes, and merges nested category products with `/products/` results. Categories are resolved by UUID when present or by case-folded title otherwise.

## Preconditions

- Supabase project exists (`los-varela`, ref `qgndaeiibdzjvlejchkk`, status `ACTIVE_HEALTHY`).
- Supabase Storage bucket `media` exists with public read enabled.
- Supabase Storage S3-compatible credentials are configured in the environment (`SUPABASE_URL`, `SUPABASE_STORAGE_BUCKET`, `SUPABASE_S3_ENDPOINT`, `SUPABASE_S3_REGION`, `SUPABASE_S3_ACCESS_KEY_ID`, `SUPABASE_S3_SECRET_ACCESS_KEY`).
- Database migrations have been applied via `DIRECT_DATABASE_URL` (direct or session pooler connection).
- No production writes are being accepted by the new deployment during the initial import, or the import runs before traffic cutover.

## Import command

Implemented at `api/management/commands/import_catalog.py`:

```bash
python manage.py import_catalog --source-url https://losvarelaadmin.pythonanywhere.com --dry-run --skip-images
python manage.py import_catalog --source-url https://losvarelaadmin.pythonanywhere.com
```

Options:

- `--source-url` — legacy API base URL (defaults to `https://losvarelaadmin.pythonanywhere.com`).
- `--dry-run` — fetch/validate and report creates/updates without writing DB or storage.
- `--active-only` — skip inactive records, including inactive nested products.
- `--skip-images` — skip image downloads/uploads.
- `--timeout` — HTTP timeout in seconds (default 30).
- `--image-workers` — concurrent image download/upload workers (default 8).

Behavior:

1. Fetches `/categories/`; extracts embedded `products` with the parent category `id` attached as `category_id`.
2. Fetches `/products/`; merges by record id, preferring the dedicated products endpoint when both sources contain a record.
3. Fetches categories first, preserving UUIDs, titles, image paths, `is_active`, and timestamps. Timestamps are written after save because `auto_now`/`auto_now_add` fields would otherwise overwrite them.
4. Imports products next, resolving category by `category_id` or category title, preserving UUID, slug, description, price, optional `fake_price`, `is_active`, `category`, and timestamps.
5. Downloads images with timeout/size limits (`MAX_IMAGE_UPLOAD_BYTES`, default 4 MB), requires `http`/`https` image URLs, validates that the bytes are an allowed image format, and stores them through `default_storage` under the same relative paths (`category_images/...`, `product_images/...`), skipping upload when an existing object has the same size. `--dry-run` downloads/validates images without saving; `--skip-images` bypasses them.
6. Uses `update_or_create` inside per-record transactions; reruns are idempotent. Records absent from the source are not deleted. Rejects negative prices and `fake_price <= price` per record.
7. Prints a summary of created/updated/inactive records and image counts; exits with `CommandError` if any record/image errors occurred.

A live dry-run without images already succeeded locally:

```text
Fetched 10 categories and 213 products.
Import summary: categories_created=10, products_created=213, products_inactive=81
```

## Execution steps after credentials are configured

1. Run `python manage.py audit_catalog` against the target database before adding constraints; fix any product with `fake_price <= price` (the migration fails loudly and lists offenders).
2. Apply migrations to Supabase using `DIRECT_DATABASE_URL` (or the GitHub Actions `migrate-production` workflow). Migration `0004` changes `Product.category` to `PROTECT` and adds the `fake_price > price` constraint.
2. Run `--dry-run` with images (`python manage.py import_catalog --dry-run --timeout 60`) to validate all source image URLs; use `--skip-images` first if doing a quick sanity check.
3. Run the real import with production storage settings; capture logs (223 images expected at current source count).
4. Verify:
   - Category count (10) and product count (213: 132 active, 81 inactive).
   - Sampled UUIDs, slugs, prices, and timestamps match source values.
   - API responses preserve contract fields/types (`category` title string, `category_id` UUID, numeric decimals).
   - Product/category image URLs return HTTP 200 from the Supabase Storage public URL.
   - Public endpoints exclude inactive records; admin key (`X-API-Key`) includes them.
   - Filters/search/ordering/pagination work against Postgres.
5. Run frontend smoke tests against the new API.
6. Keep an export/summary until cutover is verified.

## Rollback and reruns

- The source API remains read-only during import; nothing changes there.
- To retry into a fresh Supabase database: reset/recreate the isolated database, run migrations, and rerun the importer.
- If a partial import needs cleanup, delete imported products/categories and uploaded objects deliberately; prefer resetting an isolated staging database over dropping unrelated tables.
- Do not accept production writes until verification is complete.
