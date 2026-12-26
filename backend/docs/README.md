# Backend Documentation

Operational and planning documents for the Django backend.

## Index

- [`../UPGRADE_PLAN.md`](../UPGRADE_PLAN.md) — phased upgrade plan, decisions, acceptance criteria, and verification checklist.
- [`VERCEL_SUPABASE_DEPLOYMENT.md`](VERCEL_SUPABASE_DEPLOYMENT.md) — target architecture, environment variables, Supabase/Vercel setup, CI migrations, and cutover/rollback.
- [`CATALOG_MIGRATION.md`](CATALOG_MIGRATION.md) — importing the live catalog and images from the existing PythonAnywhere API into Supabase.
- [`API_SECURITY.md`](API_SECURITY.md) — public vs. protected API access, `X-API-Key` contract, throttling, and frontend coordination.
- [`API_VERSIONING.md`](API_VERSIONING.md) — `/api/v1/` canonical routes, legacy aliases, and deprecation steps.

## Recommended reading order

1. `../UPGRADE_PLAN.md` for scope and sequencing.
2. `VERCEL_SUPABASE_DEPLOYMENT.md` before provisioning Vercel/Supabase environments.
3. `CATALOG_MIGRATION.md` before running any import against the live source.
4. `API_SECURITY.md` before changing permissions or frontend admin server functions.
5. `API_VERSIONING.md` before changing route prefixes or deprecating legacy aliases.

Keep these documents updated when architecture, environment variables, deployment commands, or API auth behavior changes. No secrets belong in these files; use environment variables in Vercel and GitHub Actions.
