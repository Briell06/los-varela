# API Security: Public Reads and Admin API Key

## Goals

- Storefront visitors can read active categories and products without authentication.
- Writes (`POST`, `PUT`, `PATCH`, `DELETE`) on products/categories require a server-to-server API key.
- `include_inactive=true` reads require the same server-to-server API key so hidden records are not publicly enumerable.
- The key is never exposed to browsers, client bundles, or `VITE_*` environment variables.

## Contract

- Header: `X-API-Key: <BACKEND_API_KEY>`
- Backend environment variable: `BACKEND_API_KEY` (secret, not committed).
- Frontend environment variable: `BACKEND_API_KEY` (server-only; used by admin server functions).
- Missing or invalid key on protected operations returns HTTP `401` (or the DRF authentication/permission error chosen during implementation, consistently documented and tested).
- Public active-only list/detail endpoints behave as before without the header.

### Protected operations

- `POST`, `PUT`, `PATCH`, `DELETE` on `/products/` and `/categories/`
- Any `/products/` or `/categories/` request with `include_inactive=true` (including detail/retrieve and list)
- Any future write/admin-only endpoints should use the same permission class.

### Public operations

- `GET` lists and details of active products/categories
- All existing filter/search/ordering/pagination query parameters (public data only)

## Implementation notes

- Implemented in `api/authentication.py` (`ApiKeyAuthentication`), `api/permissions.py` (`IsPublicReadOrApiKey`), and `api/utils.py` (`include_inactive_requested`).
- The custom DRF authentication reads `X-API-Key`, compares it with `settings.BACKEND_API_KEY` using `secrets.compare_digest`, returns an authenticated anonymous principal with a sentinel `request.auth`, and registers an OpenAPI `ApiKeyAuth` security scheme.
- Empty/unset `BACKEND_API_KEY` is treated as no valid key (fail closed for protected operations; never treats an empty configured key as valid).
- Missing/invalid keys return HTTP 401. Do not log the key or include it in error messages.
- Django admin continues to use Django session authentication and is unaffected by the API key, aside from its own permissions.
- Frontend server API client supports forwarding headers (`frontend/src/lib/api/client.server.ts`); `frontend/src/lib/api/admin.server.ts` sends `X-API-Key` from server-only `BACKEND_API_KEY` and `isAdminConfigured()` requires both `ADMIN_PASSWORD` and `BACKEND_API_KEY`.
- Do not add the key to browser fetch calls that run in client components or to `VITE_*` variables.

## Frontend coordination

- Add `BACKEND_API_KEY` as a server-only Vercel environment variable for the frontend project.
- Update the server-side admin API client/functions to include `X-API-Key` when calling the backend.
- Keep `ADMIN_PASSWORD` (frontend admin gate) and `BACKEND_API_KEY` as separate secrets.
- Deploy backend and frontend changes as a coordinated release so admin CRUD does not briefly fail. For preview environments, use matching keys per environment.

## Key rotation

1. Generate a new random key.
2. Update `BACKEND_API_KEY` in both backend and frontend Vercel environments (and CI if used).
3. Redeploy both projects; the old key becomes invalid once the backend is updated.
4. Verify public reads, admin CRUD, and inactive catalog access.

## Tests required

- Public active list/detail works without a key.
- Writes without a key are rejected; writes with an invalid key are rejected.
- Writes with the valid key succeed for create/update/delete.
- `include_inactive=true` is rejected without a key and allowed with the valid key.
- Empty/unset `BACKEND_API_KEY` configuration fails closed for protected operations.
- The frontend admin flow (at least manually or through integration smoke tests) succeeds with the header.
