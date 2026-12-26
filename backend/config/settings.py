"""Django settings for the Los Varela backend.

Configuration is environment-driven. Local development defaults to SQLite and
local filesystem media; production uses Supabase Postgres and Supabase Storage.
"""

import os
import sys
from pathlib import Path

import dj_database_url
from django.core.exceptions import ImproperlyConfigured

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = Path(os.environ.get("DATA_DIR", BASE_DIR))


def env_bool(name: str, default: bool = False) -> bool:
    return os.environ.get(name, str(default)).strip().lower() in {
        "1",
        "true",
        "yes",
        "on",
    }


def env_list(name: str, default: list[str] | None = None) -> list[str]:
    value = os.environ.get(name)
    if value is None:
        return list(default or [])
    return [item.strip() for item in value.split(",") if item.strip()]


def unique(values: list[str]) -> list[str]:
    return list(dict.fromkeys(values))


# SECURITY WARNING: keep the secret key used in production secret!
DEBUG = env_bool("DEBUG", True)

SECRET_KEY = os.environ.get("SECRET_KEY")
if not SECRET_KEY:
    if DEBUG:
        SECRET_KEY = "django-insecure-local-development-only-key"
    else:
        raise ImproperlyConfigured("SECRET_KEY must be set when DEBUG is false.")

ALLOWED_HOSTS = unique(
    [
        "localhost",
        "127.0.0.1",
        "testserver",
        "losvarelaadmin.pythonanywhere.com",
        *env_list("ALLOWED_HOSTS"),
    ]
)

CSRF_TRUSTED_ORIGINS = env_list("CSRF_TRUSTED_ORIGINS")

# Vercel exposes the current deployment hostname and production hostname.
for _vercel_host in (
    os.environ.get("VERCEL_URL"),
    os.environ.get("VERCEL_PROJECT_PRODUCTION_URL"),
):
    if not _vercel_host:
        continue
    _vercel_host = (
        _vercel_host.removeprefix("https://").removeprefix("http://").rstrip("/")
    )
    if _vercel_host not in ALLOWED_HOSTS:
        ALLOWED_HOSTS.append(_vercel_host)
    _vercel_origin = f"https://{_vercel_host}"
    if _vercel_origin not in CSRF_TRUSTED_ORIGINS:
        CSRF_TRUSTED_ORIGINS.append(_vercel_origin)

CSRF_TRUSTED_ORIGINS = unique(CSRF_TRUSTED_ORIGINS)

SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")

# Application definition

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "api.apps.ApiConfig",
    # 3rd party
    "rest_framework",
    "django_filters",
    "corsheaders",
    "drf_spectacular",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "config.wsgi.application"


# Database
# https://docs.djangoproject.com/en/6.1/ref/settings/#databases
#
# Runtime traffic uses DATABASE_URL (Supabase transaction pooler in
# production). Administrative commands that touch schema/data use
# DIRECT_DATABASE_URL when configured, falling back to DATABASE_URL.

DIRECT_DB_COMMANDS = {
    "createsuperuser",
    "dbshell",
    "dumpdata",
    "flush",
    "import_catalog",
    "loaddata",
    "makemigrations",
    "migrate",
    "seed_catalog",
    "showmigrations",
}
_command = sys.argv[1] if len(sys.argv) > 1 else ""
_use_direct_database = _command in DIRECT_DB_COMMANDS and bool(
    os.environ.get("DIRECT_DATABASE_URL")
)
_database_url = (
    os.environ.get("DIRECT_DATABASE_URL")
    if _use_direct_database
    else os.environ.get("DATABASE_URL")
)

if not _database_url:
    DATA_DIR.mkdir(parents=True, exist_ok=True)

DATABASES = {
    "default": dj_database_url.parse(
        _database_url or f"sqlite:///{DATA_DIR / 'db.sqlite3'}",
        conn_max_age=0,
    )
}

if DATABASES["default"]["ENGINE"] == "django.db.backends.postgresql":
    # Supabase's transaction pooler (PgBouncer) does not support server-side
    # cursors or prepared statements in transaction mode.
    DATABASES["default"]["DISABLE_SERVER_SIDE_CURSORS"] = True
    DATABASES["default"].setdefault("OPTIONS", {})
    DATABASES["default"]["OPTIONS"].setdefault("prepare_threshold", None)


# Password validation
# https://docs.djangoproject.com/en/6.1/ref/settings/#auth-password-validators

AUTH_PASSWORD_VALIDATORS = [
    {
        "NAME": (
            "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"
        ),
    },
    {
        "NAME": "django.contrib.auth.password_validation.MinimumLengthValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.CommonPasswordValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.NumericPasswordValidator",
    },
]


# Internationalization
# https://docs.djangoproject.com/en/6.1/topics/i18n/

LANGUAGE_CODE = "es-mx"

TIME_ZONE = "UTC"

USE_I18N = True

USE_TZ = True


# Static files (CSS, JavaScript, Images)
# https://docs.djangoproject.com/en/6.1/howto/static-files/

STATIC_URL = "/static/"
STATIC_ROOT = BASE_DIR / "static"


# Media files
#
# Production uses Supabase Storage (S3-compatible or REST with service role).
# Local development uses the filesystem under DATA_DIR/media.

MAX_IMAGE_UPLOAD_BYTES = int(
    os.environ.get("MAX_IMAGE_UPLOAD_BYTES", str(4 * 1024 * 1024))
)

SUPABASE_URL = os.environ.get("SUPABASE_URL", "").rstrip("/")
SUPABASE_STORAGE_BUCKET = os.environ.get("SUPABASE_STORAGE_BUCKET", "").strip()
SUPABASE_SERVICE_ROLE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "").strip()
USE_SUPABASE_STORAGE = bool(SUPABASE_URL and SUPABASE_STORAGE_BUCKET)

STORAGES = {
    "default": {
        "BACKEND": "django.core.files.storage.FileSystemStorage",
    },
    "staticfiles": {
        "BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage",
    },
}

if USE_SUPABASE_STORAGE:
    _s3_endpoint = os.environ.get(
        "SUPABASE_S3_ENDPOINT", f"{SUPABASE_URL}/storage/v1/s3"
    ).strip()
    _s3_access_key = os.environ.get("SUPABASE_S3_ACCESS_KEY_ID", "").strip()
    _s3_secret_key = os.environ.get("SUPABASE_S3_SECRET_ACCESS_KEY", "").strip()

    _supabase_public_url = (
        f"{SUPABASE_URL}/storage/v1/object/public/{SUPABASE_STORAGE_BUCKET}/"
    )
    _media_public_base_url = os.environ.get("MEDIA_PUBLIC_BASE_URL", "").strip()
    MEDIA_URL = (
        f"{_media_public_base_url.rstrip('/')}/"
        if _media_public_base_url
        else _supabase_public_url
    )
    if _s3_access_key and _s3_secret_key:
        STORAGES["default"] = {
            "BACKEND": "config.storage.SupabaseS3Storage",
            "OPTIONS": {
                "bucket_name": SUPABASE_STORAGE_BUCKET,
                "endpoint_url": _s3_endpoint,
                "access_key": _s3_access_key,
                "secret_key": _s3_secret_key,
                "region_name": os.environ.get("SUPABASE_S3_REGION", "us-east-1"),
                "signature_version": "s3v4",
                "addressing_style": "path",
                "default_acl": None,
                "querystring_auth": False,
                "file_overwrite": True,
            },
        }
    elif SUPABASE_SERVICE_ROLE_KEY:
        STORAGES["default"] = {
            "BACKEND": "config.storage.SupabaseStorage",
            "OPTIONS": {
                "supabase_url": SUPABASE_URL,
                "bucket_name": SUPABASE_STORAGE_BUCKET,
                "service_role_key": SUPABASE_SERVICE_ROLE_KEY,
                "public_base_url": MEDIA_URL,
            },
        }
    else:
        raise ImproperlyConfigured(
            "Supabase Storage requires either SUPABASE_S3_ACCESS_KEY_ID/"
            "SUPABASE_S3_SECRET_ACCESS_KEY or SUPABASE_SERVICE_ROLE_KEY."
        )
else:
    MEDIA_URL = "/media/"
    MEDIA_ROOT = DATA_DIR / "media"


# Default primary key field type
# https://docs.djangoproject.com/en/6.1/ref/settings/#default-auto-field

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"


REST_FRAMEWORK = {
    "COERCE_DECIMAL_TO_STRING": False,
    "DEFAULT_SCHEMA_CLASS": "drf_spectacular.openapi.AutoSchema",
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 12,
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "api.authentication.ApiKeyAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": [
        "api.permissions.IsPublicReadOrApiKey",
    ],
    "DEFAULT_FILTER_BACKENDS": [
        "django_filters.rest_framework.DjangoFilterBackend",
        "api.filters.AccentInsensitiveSearchFilter",
        "rest_framework.filters.OrderingFilter",
    ],
}

BACKEND_API_KEY = os.environ.get("BACKEND_API_KEY", "")

SPECTACULAR_SETTINGS = {
    "TITLE": "Los Varela API",
    "DESCRIPTION": (
        "Catálogo de productos y categorías de Los Varela. Las lecturas "
        "públicas muestran solo registros activos; las escrituras y las "
        "consultas con include_inactive requieren la cabecera X-API-Key."
    ),
    "VERSION": "1.0.0",
    "SERVE_INCLUDE_SCHEMA": False,
}

CORS_ALLOWED_ORIGINS = unique(
    [
        "http://localhost:3000",
        "https://los-varela.vercel.app",
        *env_list("CORS_ALLOWED_ORIGINS"),
    ]
)

# Production hardening
if not DEBUG:
    SECURE_SSL_REDIRECT = env_bool("SECURE_SSL_REDIRECT", True)
    SESSION_COOKIE_SECURE = env_bool("SESSION_COOKIE_SECURE", True)
    CSRF_COOKIE_SECURE = env_bool("CSRF_COOKIE_SECURE", True)
    SECURE_HSTS_SECONDS = int(os.environ.get("SECURE_HSTS_SECONDS", "31536000"))
    SECURE_HSTS_INCLUDE_SUBDOMAINS = env_bool("SECURE_HSTS_INCLUDE_SUBDOMAINS", True)
    SECURE_HSTS_PRELOAD = env_bool("SECURE_HSTS_PRELOAD", True)

SECURE_CONTENT_TYPE_NOSNIFF = True
SECURE_REFERRER_POLICY = "same-origin"
X_FRAME_OPTIONS = "DENY"

LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {
        "simple": {
            "format": "{levelname} {asctime} {name}: {message}",
            "style": "{",
        },
    },
    "handlers": {
        "console": {
            "class": "logging.StreamHandler",
            "formatter": "simple",
        },
    },
    "root": {
        "handlers": ["console"],
        "level": os.environ.get("LOG_LEVEL", "INFO"),
    },
}
