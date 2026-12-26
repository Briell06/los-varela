# API Security: Public Reads, API Key, and Throttling

## Goals

- Storefront visitors can read active categories and products without authentication.
- Writes (`POST`, `PUT`, `PATCH`, `DELETE`) on products/categories require a server-to-server API key.
- `include_inactive=true` reads require the same server-to-server API key so hidden records are not publicly enumerable.
- The key is never exposed to browsers, client bundles, or `VITE_*` environment variables.
- Public reads and protected admin operations are rate limited.

## Contract

- Header: `X-API-Key: <BACKEND_API_KEY>`
- Backend environment variable: `BACKEND_API_KEY` (secret, not committed).
- Frontend environment variable: `BACKEND_API_KEY` (server-only; used by admin server functions).
- Missing or invalid key on protected operations returns HTTP `401`.
- Public active-only list/detail endpoints behave as before without the header.
- Exceeding a throttle returns HTTP `429` with `Retry-After`.
- Canonical routes are under `/api/v1/`; legacy unversioned routes share the same rules (see [`API_VERSIONING.md`](API_VERSIONING.md)).

### Protected operations

- `POST`, `PUT`, `PATCH`, `DELETE` on `/api/v1/products/` and `/api/v1/categories/`
- Any `/api/v1/products/` or `/api/v1/categories/` request with `include_inactive=true` (including detail/retrieve and list)
- Any future write/admin-only endpoints should use the same permission class.

### Public operations

- `GET` lists and details of active products/categories
- All existing filter/search/ordering/pagination query parameters (public data only)

## Implementation notes

- Implemented in `api/authentication.py` (`ApiKeyAuthentication`), `api/permissions.py` (`IsPublicReadOrApiKey`), `api/throttles.py`, and `api/utils.py` (`include_inactive_requested`).
- The custom DRF authentication reads `X-API-Key`, compares it with `settings.BACKEND_API_KEY` using `secrets.compare_digest` over UTF-8 bytes (non-ASCII keys return 401, never 500), returns an authenticated anonymous principal with a sentinel `request.auth`, and registers an OpenAPI `ApiKeyAuth` security scheme. Public `GET` operations are annotated `auth=[]` so they do not advertise `ApiKeyAuth` in the schema.
- Empty/unset `BACKEND_API_KEY` is treated as no valid key (fail closed for protected operations; never treats an empty configured key as valid).
- Missing/invalid keys return HTTP 401. Do not log the key or include it in error messages.
- Throttling uses DRF `SimpleRateThrottle` subclasses with `DEFAULT_THROTTLE_RATES` (`public_read` default `600/min` keyed by client IP for public reads; `api_write` default `60/min` for API-key writes and `include_inactive` reads). Rates are env-configurable (`THROTTLE_PUBLIC_READ_RATE`, `THROTTLE_API_WRITE_RATE`).
- Django's default cache is per-process; on Vercel serverless each instance has its own counters. Configure Vercel Firewall/WAF rate limits for global protection and treat DRF throttling as a best-effort in-app guard.
- The Django admin app and `/admin/` route were removed. The frontend `/admin` panel is the only catalog management UI.
- Frontend server API client supports forwarding headers (`frontend/src/lib/api/client.server.ts`); `frontend/src/lib/api/admin.server.ts` sends `X-API-Key` from server-only `BACKEND_API_KEY` and `isAdminConfigured()` requires both `ADMIN_PASSWORD` and `BACKEND_API_KEY`. Requests use `/api/v1/` routes.
- Do not add the key to browser fetch calls that run in client components or to `VITE_*` variables.
- Image uploads are validated for size (`MAX_IMAGE_UPLOAD_BYTES`, default 4 MB), real image content, and allowed formats (JPEG, PNG, WebP, GIF, AVIF). `import_catalog` only downloads images over `http`/`https` and applies the same limits.
- `Product.category` uses `on_delete=PROTECT`; deleting a category with products returns HTTP `409` instead of deleting products. `fake_price` must be null or strictly greater than `price` (database constraint + serializer validation).

## Frontend coordination

- Add `BACKEND_API_KEY` as a server-only Vercel environment variable for the frontend project.
- Keep `ADMIN_PASSWORD` (frontend admin gate) and `BACKEND_API_KEY` as separate secrets.
- Deploy backend and frontend changes as a coordinated release so admin CRUD does not briefly fail. For preview environments, use matching keys per environment.

## Key rotation

1. Generate a new random key.
2. Update `BACKEND_API_KEY` in both backend and frontend Vercel environments (and CI if used).
3. Redeploy both projects; the old key becomes invalid once the backend is updated.
4. Verify public reads, admin CRUD, and inactive catalog access.

## Tests

- Public active list/detail works without a key.
- Writes without a key are rejected; writes with an invalid or non-ASCII key are rejected.
- Writes with the valid key succeed for create/update/delete.
- `include_inactive=true` is rejected without a key and allowed with the valid key.
- Empty/unset `BACKEND_API_KEY` configuration fails closed for protected operations.
- Public reads and API-key writes return 429 when their throttle is exceeded.
- OpenAPI schema exposes only `/api/v1/` paths, leaves public reads without required auth, and marks writes with `ApiKeyAuth`.
- Legacy unversioned aliases keep working during the transition.
- The frontend admin flow (at least manually or through integration smoke tests) succeeds with the header.
