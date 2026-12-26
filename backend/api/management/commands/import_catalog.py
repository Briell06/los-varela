"""Import the live catalog from the legacy API into the new backend."""

import json
from collections import Counter
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import UTC, datetime
from decimal import Decimal, InvalidOperation
from pathlib import PurePosixPath
from urllib.error import HTTPError, URLError
from urllib.parse import unquote, urlencode, urljoin, urlparse
from urllib.request import Request, urlopen
from uuid import UUID

from django.core.exceptions import ValidationError as DjangoValidationError
from django.core.files.base import ContentFile
from django.core.files.storage import default_storage
from django.core.management.base import BaseCommand, CommandError
from django.db import IntegrityError, transaction
from django.utils.dateparse import parse_datetime

from api.image_utils import max_image_upload_bytes, validate_image_bytes
from api.models import Category, Product

DEFAULT_SOURCE_URL = "https://losvarelaadmin.pythonanywhere.com"
SOURCE_INDEX_ERRORS = {400, 403, 404}


class SourceAPIError(Exception):
    def __init__(self, message: str, status: int | None = None):
        super().__init__(message)
        self.status = status


def parse_timestamp(value: str | None) -> datetime | None:
    if not value:
        return None
    parsed = parse_datetime(value)
    if parsed is None:
        raise ValueError(f"Invalid timestamp: {value!r}")
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=UTC)
    return parsed


def validate_http_url(url: str, label: str = "URL") -> None:
    parsed = urlparse(url)
    if parsed.scheme not in {"http", "https"} or not parsed.netloc:
        raise SourceAPIError(f"Unsupported {label} scheme: {url!r}")


def normalize_image_path(image_value: str | None, folder: str) -> str | None:
    if not image_value:
        return None
    parsed = urlparse(image_value)
    path = unquote(parsed.path)
    if "/media/" in path:
        path = path.split("/media/", 1)[1]
    path = path.lstrip("/")
    if not path:
        return None

    posix_path = PurePosixPath(path)
    if ".." in posix_path.parts:
        raise ValueError(f"Unsafe image path: {image_value!r}")
    if not posix_path.parts or posix_path.parts[0] not in {
        "category_images",
        "product_images",
    }:
        path = f"{folder}/{posix_path.name}"
    return path


class Command(BaseCommand):
    help = (
        "Import categories, products, and images from the legacy Los Varela API, "
        "preserving UUIDs, slugs, timestamps, and inactive status when available."
    )

    def add_arguments(self, parser):
        parser.add_argument(
            "--source-url",
            default=DEFAULT_SOURCE_URL,
            help=f"Legacy API base URL (default: {DEFAULT_SOURCE_URL})",
        )
        parser.add_argument(
            "--dry-run",
            action="store_true",
            help="Fetch and validate data without writing database or storage.",
        )
        parser.add_argument(
            "--active-only",
            action="store_true",
            help="Do not request inactive records from the source API.",
        )
        parser.add_argument(
            "--skip-images",
            action="store_true",
            help="Do not download or upload images.",
        )
        parser.add_argument(
            "--timeout",
            type=int,
            default=30,
            help="HTTP timeout in seconds (default: 30).",
        )
        parser.add_argument(
            "--image-workers",
            type=int,
            default=8,
            help="Concurrent image download/upload workers (default: 8).",
        )

    def handle(self, *args, **options):
        self.source_url = options["source_url"].rstrip("/")
        self.dry_run = options["dry_run"]
        self.skip_images = options["skip_images"]
        self.timeout = options["timeout"]
        self.image_workers = max(1, options["image_workers"])
        self.active_only = options["active_only"]
        self.stats = Counter()
        self.errors: list[str] = []
        self._image_results: dict[str, tuple[str, str]] = {}
        self._category_ids: set[UUID] = set()
        self._category_ids_by_title: dict[str, UUID] = {}

        if not self.source_url.startswith(("http://", "https://")):
            raise CommandError("--source-url must start with http:// or https://")

        if self.dry_run:
            self.stdout.write("Running in dry-run mode; no data will be written.")

        categories = self._fetch_collection(
            "/categories/", include_inactive=not self.active_only
        )

        # The legacy categories endpoint embeds the category's products,
        # including inactive products that the products endpoint omits.
        products_by_id: dict[str, dict] = {}
        for category in categories:
            nested_products = category.pop("products", None) or []
            for nested_product in nested_products:
                if self.active_only and not nested_product.get("is_active", True):
                    continue
                enriched_product = dict(nested_product)
                enriched_product.setdefault("category_id", category.get("id"))
                products_by_id[str(enriched_product.get("id"))] = enriched_product

        for product in self._fetch_collection(
            "/products/", include_inactive=not self.active_only
        ):
            # Prefer the dedicated products endpoint when both sources contain
            # the same record.
            products_by_id[str(product.get("id"))] = product

        products = list(products_by_id.values())

        self.stdout.write(
            f"Fetched {len(categories)} categories and {len(products)} products."
        )

        self._prepare_images(categories, products)

        for category in categories:
            self._import_category(category)
        for product in products:
            self._import_product(product)

        self._write_summary()

        if self.errors:
            raise CommandError(f"Import completed with {len(self.errors)} error(s).")

    def _fetch_json(self, url: str):
        request = Request(
            url,
            headers={
                "Accept": "application/json",
                "User-Agent": "los-varela-catalog-importer/1.0",
            },
        )
        try:
            with urlopen(request, timeout=self.timeout) as response:
                payload = response.read()
                charset = (
                    response.headers.get_content_charset()
                    if getattr(response, "headers", None)
                    else None
                ) or "utf-8"
        except HTTPError as exc:
            raise SourceAPIError(
                f"GET {url} returned HTTP {exc.code}", status=exc.code
            ) from exc
        except URLError as exc:
            raise SourceAPIError(f"Could not reach {url}: {exc.reason}") from exc
        except TimeoutError as exc:
            raise SourceAPIError(f"Timeout fetching {url}") from exc

        try:
            return json.loads(payload.decode(charset))
        except (UnicodeDecodeError, json.JSONDecodeError) as exc:
            raise SourceAPIError(f"Invalid JSON from {url}") from exc

    def _fetch_collection(self, endpoint: str, *, include_inactive: bool) -> list[dict]:
        if include_inactive:
            try:
                return self._fetch_paginated(endpoint, include_inactive=True)
            except SourceAPIError as exc:
                if exc.status not in SOURCE_INDEX_ERRORS:
                    raise CommandError(str(exc)) from exc
                self.stdout.write(
                    self.style.WARNING(
                        "Source API rejected include_inactive=true; importing "
                        "active records only."
                    )
                )
        try:
            return self._fetch_paginated(endpoint, include_inactive=False)
        except SourceAPIError as exc:
            raise CommandError(str(exc)) from exc

    def _fetch_paginated(self, endpoint: str, *, include_inactive: bool) -> list[dict]:
        url = f"{self.source_url}{endpoint}"
        if include_inactive:
            url = f"{url}?{urlencode({'include_inactive': 'true'})}"

        results: list[dict] = []
        visited: set[str] = set()
        while url:
            if url in visited:
                raise SourceAPIError(f"Pagination loop detected at {url}")
            visited.add(url)
            data = self._fetch_json(url)
            if isinstance(data, list):
                results.extend(data)
                break
            if not isinstance(data, dict) or "results" not in data:
                raise SourceAPIError(
                    f"Unexpected paginated response from {url}: missing results"
                )
            results.extend(data["results"])
            next_url = data.get("next")
            url = urljoin(url, next_url) if next_url else ""
        return results

    def _download_image(self, image_url: str) -> bytes:
        validate_http_url(image_url, label="image URL")
        request = Request(
            image_url,
            headers={"User-Agent": "los-varela-catalog-importer/1.0"},
        )
        max_bytes = max_image_upload_bytes()
        try:
            with urlopen(request, timeout=self.timeout) as response:
                data = response.read(max_bytes + 1)
        except HTTPError as exc:
            raise SourceAPIError(
                f"GET {image_url} returned HTTP {exc.code}", status=exc.code
            ) from exc
        except URLError as exc:
            raise SourceAPIError(
                f"Could not download {image_url}: {exc.reason}"
            ) from exc
        except TimeoutError as exc:
            raise SourceAPIError(f"Timeout downloading {image_url}") from exc
        if not data:
            raise SourceAPIError(f"Empty image response from {image_url}")
        if len(data) > max_bytes:
            raise SourceAPIError(
                f"Image exceeds the maximum upload size of {max_bytes} bytes: "
                f"{image_url}"
            )
        try:
            validate_image_bytes(data, max_bytes=max_bytes)
        except DjangoValidationError as exc:
            message = " ".join(exc.messages)
            raise SourceAPIError(f"Invalid image {image_url}: {message}") from exc
        return data

    def _prepare_images(self, categories: list[dict], products: list[dict]) -> None:
        if self.skip_images:
            return

        tasks: dict[str, str] = {}
        for records, folder in (
            (categories, "category_images"),
            (products, "product_images"),
        ):
            for record in records:
                image_value = record.get("image")
                if not image_value:
                    continue
                try:
                    path = normalize_image_path(image_value, folder)
                except ValueError:
                    # Per-record import reports the validation error.
                    continue
                if path:
                    tasks.setdefault(path, image_value)

        if not tasks:
            return

        total = len(tasks)
        self.stdout.write(
            f"Preparing {total} images with {self.image_workers} worker(s)..."
        )
        completed = 0
        with ThreadPoolExecutor(max_workers=self.image_workers) as pool:
            futures = {
                pool.submit(self._process_image, path, image_url): path
                for path, image_url in tasks.items()
            }
            for future in as_completed(futures):
                path = futures[future]
                try:
                    status = future.result()
                except Exception as exc:
                    self._image_results[path] = ("error", str(exc))
                else:
                    self._image_results[path] = ("ok", status)
                completed += 1
                if completed == total or completed % 25 == 0:
                    self.stdout.write(f"Images prepared: {completed}/{total}")

    def _remote_image_size(self, image_url: str) -> int | None:
        request = Request(
            image_url,
            method="HEAD",
            headers={"User-Agent": "los-varela-catalog-importer/1.0"},
        )
        try:
            with urlopen(request, timeout=self.timeout) as response:
                headers = getattr(response, "headers", None)
                get_header = getattr(headers, "get", None)
                length = get_header("Content-Length") if callable(get_header) else None
        except HTTPError, URLError, TimeoutError:
            return None
        if length is None:
            return None
        try:
            return int(length)
        except TypeError, ValueError:
            return None

    def _process_image(self, path: str, image_url: str) -> str:
        validate_http_url(image_url, label="image URL")
        if not self.dry_run:
            try:
                if default_storage.exists(path):
                    stored_size = default_storage.size(path)
                    if self._remote_image_size(image_url) == stored_size:
                        return "reused"
            except NotImplementedError, OSError:
                pass

        data = self._download_image(image_url)
        if self.dry_run:
            return "validated"

        try:
            if default_storage.exists(path):
                if default_storage.size(path) == len(data):
                    return "reused"
                default_storage.delete(path)
        except NotImplementedError, OSError:
            pass

        saved_name = default_storage.save(path, ContentFile(data))
        if saved_name != path:
            raise SourceAPIError(
                f"Storage saved image as {saved_name!r}, expected {path!r}"
            )
        return "uploaded"

    def _store_image(self, path: str, image_url: str) -> None:
        if self.skip_images:
            self.stats["images_skipped"] += 1
            return

        result = self._image_results.get(path)
        if result is None:
            try:
                status = self._process_image(path, image_url)
            except Exception as exc:
                raise SourceAPIError(f"image {path}: {exc}") from exc
        else:
            state, value = result
            if state == "error":
                raise SourceAPIError(f"image {path}: {value}")
            status = value

        stat_key = {
            "validated": "images_validated",
            "reused": "images_reused",
            "uploaded": "images_uploaded",
        }[status]
        self.stats[stat_key] += 1

    def _import_category(self, data: dict) -> None:
        label = f"category {data.get('id')}"
        try:
            category_id = UUID(str(data["id"]))
            title = str(data["title"]).strip()
            if not title:
                raise ValueError("title is empty")
            image_value = data.get("image")
            image_path = normalize_image_path(image_value, "category_images")
            if not image_path or not image_value:
                raise ValueError("image is missing")
            created_at = parse_timestamp(data.get("created_at"))
            updated_at = parse_timestamp(data.get("updated_at"))

            if image_value and not self.skip_images:
                self._store_image(image_path, image_value)

            if self.dry_run:
                created = not Category.objects.filter(pk=category_id).exists()
            else:
                with transaction.atomic():
                    category, created = Category.objects.update_or_create(
                        id=category_id,
                        defaults={
                            "title": title,
                            "image": image_path,
                            "is_active": bool(data.get("is_active", True)),
                        },
                    )
                    updates = {}
                    if created_at:
                        updates["created_at"] = created_at
                    if updated_at:
                        updates["updated_at"] = updated_at
                    if updates:
                        Category.objects.filter(pk=category.pk).update(**updates)

            self._category_ids.add(category_id)
            self._category_ids_by_title[title.casefold()] = category_id
            self.stats["categories_created" if created else "categories_updated"] += 1
            if not data.get("is_active", True):
                self.stats["categories_inactive"] += 1
        except (KeyError, TypeError, ValueError, SourceAPIError) as exc:
            self._record_error(f"{label}: {exc}")
        except IntegrityError as exc:
            self._record_error(f"{label}: database integrity error ({exc})")

    def _import_product(self, data: dict) -> None:
        label = f"product {data.get('id')}"
        try:
            product_id = UUID(str(data["id"]))
            title = str(data["title"]).strip()
            slug = str(data["slug"]).strip()
            if not title or not slug:
                raise ValueError("title or slug is empty")

            category_title = str(data.get("category", "")).strip()
            raw_category_id = data.get("category_id")
            if raw_category_id:
                category_id = UUID(str(raw_category_id))
            else:
                category_id = self._category_ids_by_title.get(category_title.casefold())
                if category_id is None:
                    raise ValueError(f"unknown category title {category_title!r}")
            if category_id not in self._category_ids:
                raise ValueError(f"category {category_id} was not imported")

            price = Decimal(str(data["price"]))
            if price < 0:
                raise ValueError("price must be non-negative")
            fake_price_value = data.get("fake_price")
            fake_price = (
                Decimal(str(fake_price_value))
                if fake_price_value is not None and fake_price_value != ""
                else None
            )
            if fake_price is not None and fake_price <= price:
                raise ValueError("fake_price must be greater than price")
            image_value = data.get("image")
            image_path = normalize_image_path(image_value, "product_images")
            if not image_path or not image_value:
                raise ValueError("image is missing")
            created_at = parse_timestamp(data.get("created_at"))
            updated_at = parse_timestamp(data.get("updated_at"))

            if image_value and not self.skip_images:
                self._store_image(image_path, image_value)

            if self.dry_run:
                created = not Product.objects.filter(pk=product_id).exists()
            else:
                with transaction.atomic():
                    product, created = Product.objects.update_or_create(
                        id=product_id,
                        defaults={
                            "title": title,
                            "slug": slug,
                            "description": str(data.get("description", "")),
                            "price": price,
                            "fake_price": fake_price,
                            "image": image_path,
                            "category_id": category_id,
                            "is_active": bool(data.get("is_active", True)),
                        },
                    )
                    updates = {}
                    if created_at:
                        updates["created_at"] = created_at
                    if updated_at:
                        updates["updated_at"] = updated_at
                    if updates:
                        Product.objects.filter(pk=product.pk).update(**updates)

            self.stats["products_created" if created else "products_updated"] += 1
            if not data.get("is_active", True):
                self.stats["products_inactive"] += 1
        except (
            KeyError,
            TypeError,
            ValueError,
            InvalidOperation,
            SourceAPIError,
        ) as exc:
            self._record_error(f"{label}: {exc}")
        except IntegrityError as exc:
            self._record_error(f"{label}: database integrity error ({exc})")

    def _record_error(self, message: str) -> None:
        self.errors.append(message)
        self.stderr.write(self.style.ERROR(message))

    def _write_summary(self) -> None:
        order = (
            "categories_created",
            "categories_updated",
            "categories_inactive",
            "products_created",
            "products_updated",
            "products_inactive",
            "images_uploaded",
            "images_reused",
            "images_validated",
            "images_skipped",
        )
        parts = [f"{key}={self.stats[key]}" for key in order if self.stats[key]]
        if self.errors:
            parts.append(f"errors={len(self.errors)}")
        summary = ", ".join(parts) if parts else "no changes"
        style = self.style.WARNING if self.errors else self.style.SUCCESS
        self.stdout.write(style(f"Import summary: {summary}"))
