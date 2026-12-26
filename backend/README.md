# Los Varela — Backend

Django 5.2 + Django REST Framework 3.16 API with a Django admin for catalog management. Project-wide context and roadmap are in [`../CONTEXT.md`](../CONTEXT.md).

## Setup

Requires Python (project currently uses Python 3.14). Dependencies are pinned in `requirements.txt`:
```bash
cd backend
uv pip install -r requirements.txt   # or: pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser      # for /admin/
python manage.py runserver
```
The API runs at `http://localhost:8000`; admin at `http://localhost:8000/admin/`.

Database defaults to SQLite at `backend/db.sqlite3`; set `DATABASE_URL` to override (`dj_database_url`).

## Apps and Models

- `config/` — settings, root URLs, WSGI/ASGI.
- `api/` — domain models, admin, serializers, filters, viewsets, URLs.
- `Category`: UUID PK, `title`, `image`, `is_active`, timestamps.
- `Product`: UUID PK, `title`, unique `slug`, `description`, `price`, optional `fake_price`, `image`, FK `category`, `is_active`, timestamps.
- Images upload to `media/category_images/` and `media/product_images/` (requires Pillow; served in development via Django `static()`).
- Dependencies include `django-filter==26.2` for API filtering.

Admin labels and validation messages are Spanish (Mexico) (`LANGUAGE_CODE = "es-mx"`). Product slugs are prepopulated from title in admin.

## API

Base URL `/` with DRF router:

| Endpoint | Methods | Notes |
| --- | --- | --- |
| `/categories/` | CRUD (ModelViewSet) | Lists active categories ordered by title; paginated. Products are not nested; fetch them with `/products/?category=<uuid>`. |
| `/products/` | CRUD (ModelViewSet) | Lists active products, supports filtering, search, ordering, and pagination. |
| `/admin/` | — | Django admin for catalog operators. |

Serializers:
- `ProductSerializer` exposes `id`, `title`, `fake_price`, `price`, `category` (read-only title string), `category_id` (writable category UUID), `image`, `is_active`, `slug`, `description`, `created_at`, `updated_at`.
- `CategorySerializer` exposes category fields only (`id`, `title`, `image`, `is_active`, `created_at`, `updated_at`).

`REST_FRAMEWORK` configures:
- `COERCE_DECIMAL_TO_STRING: False` — prices are JSON numbers.
- `PageNumberPagination` with `PAGE_SIZE = 12` — list responses use the `count`, `next`, `previous`, `results` envelope and accept `?page=<n>`.
- `DjangoFilterBackend`, `SearchFilter`, and `OrderingFilter` as default filter backends.

### Product list query parameters

All product list results are active-only by default (use `include_inactive=true` for admin catalog access) and can combine these parameters:

| Parameter | Description |
| --- | --- |
| `category` | Category UUID exact match. |
| `min_price` / `max_price` | Inclusive price range (`price >= min_price`, `price <= max_price`). Invalid numbers return HTTP 400. |
| `search` | Case- and accent-insensitive search across product `title`, `description`, and category `title` (e.g. `platano` matches `plátano`; `ñ` is normalized to `n`). Uses a portable SQL expression that works on SQLite and MySQL. |
| `ordering` | Comma-separated ordering fields; supports `price`, `title`, `created_at`, and `updated_at`, each optionally prefixed with `-`. Defaults to `-updated_at`. |
| `page` | Page number for pagination (12 products per page). |
| `include_inactive` | `true`/`1` includes inactive products (admin); category list supports the same parameter. |

Examples:
```text
/products/?category=<category-uuid>&min_price=100&max_price=500&ordering=price
/products/?search=camisa&ordering=-created_at&page=2
```

**Current gaps:** no authentication/permissions (ViewSets are publicly writable), and product serializers still expose category only as a title string.

## Planned API Changes

Per project context:
- Restrict writes to authenticated/admin users.

## Testing

```bash
cd backend
python manage.py test
```
API tests live in `api/tests.py` and cover pagination, filtering by category/price, search, ordering, and active-only listing. Run migrations with `python manage.py makemigrations api` after model changes — note the root `.gitignore` ignores `migrations`, so use `git add -f` when committing them.
