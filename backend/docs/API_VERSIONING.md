# API Versioning

## Canonical routes

All catalog endpoints are versioned under `/api/v1/`:

- `/api/v1/categories/` — list/create and detail/update/delete (UUID paths)
- `/api/v1/products/` — list/create and detail/update/delete (UUID paths)

OpenAPI schema (`/api/schema/`), Swagger UI (`/api/docs/`), and ReDoc (`/api/redoc/`) remain unversioned tooling endpoints. The generated schema lists only `/api/v1/` paths.

## Legacy aliases

The original unversioned routes (`/categories/`, `/products/`) are temporarily mounted as aliases to the same viewsets so deployed clients keep working during a coordinated frontend rollout:

- Both aliases share authentication, permissions, throttling, filtering, and response contracts with `/api/v1/`.
- Legacy routes are hidden from the canonical OpenAPI schema by `config.schema.keep_versioned_endpoints_only`.
- The frontend server API clients (`frontend/src/lib/api/products.server.ts`, `categories.server.ts`, `admin.server.ts`) now request `/api/v1/` paths directly.

## Deprecation plan

1. Deploy the versioned backend and frontend together; verify storefront and `/admin` CRUD.
2. Keep the legacy aliases for at least one release window while cached clients/SSR deployments update.
3. Remove the `path("", include("api.urls"))` legacy mount from `config/urls.py` in a follow-up release. After removal, unversioned `/products/` and `/categories/` return 404.

## Adding a future version

1. Introduce `api/v2/` serializers/viewsets if the response contract must change; do not break `/api/v1/` in place.
2. Mount `path("api/v2/", include("api.urls_v2"))` in `config/urls.py`.
3. Update `config/schema.py` (`API_PREFIX`) or add a dedicated schema view/preprocessing hook when v2 becomes canonical.
4. Update the frontend server API clients to the new version and document the migration here before deprecating v1.
