"""Read-only catalog data audit."""

from collections import defaultdict
from pathlib import PurePosixPath

from django.core.management.base import BaseCommand, CommandError

from api.models import Category, Product

EXPECTED_IMAGE_FOLDERS = {
    "category": "category_images",
    "product": "product_images",
}


class Command(BaseCommand):
    help = (
        "Audit catalog data for constraint violations and data quality issues "
        "before applying model constraints. Never writes to the database."
    )

    def handle(self, *args, **options):
        categories = list(Category.objects.order_by("title", "id"))
        products = list(Product.objects.select_related("category").order_by("title"))

        self.stdout.write(
            f"Auditing {len(categories)} categories and {len(products)} products."
        )

        blocking = self._check_fake_price(products)
        blocking.extend(self._check_negative_price(products))
        warnings = self._check_duplicate_category_titles(categories)
        warnings.extend(self._check_image_paths(categories, "category"))
        warnings.extend(self._check_image_paths(products, "product"))

        for message in warnings:
            self.stdout.write(self.style.WARNING(f"WARNING: {message}"))

        for message in blocking:
            self.stderr.write(self.style.ERROR(f"ERROR: {message}"))

        if blocking:
            raise CommandError(
                f"Catalog audit found {len(blocking)} blocking issue(s)."
            )

        if warnings:
            self.stdout.write(
                self.style.WARNING(
                    f"Catalog audit passed with {len(warnings)} warning(s)."
                )
            )
        else:
            self.stdout.write(self.style.SUCCESS("Catalog audit passed."))

    def _check_fake_price(self, products: list[Product]) -> list[str]:
        issues = []
        for product in products:
            if product.fake_price is None:
                continue
            if product.fake_price <= product.price:
                issues.append(
                    f'product {product.id} ("{product.title}"): fake_price '
                    f"{product.fake_price} must be greater than price "
                    f"{product.price} (or null)."
                )
        return issues

    def _check_negative_price(self, products: list[Product]) -> list[str]:
        return [
            f'product {product.id} ("{product.title}"): price '
            f"{product.price} is negative."
            for product in Product.objects.filter(price__lt=0).order_by("title")
        ]

    def _check_duplicate_category_titles(self, categories: list[Category]) -> list[str]:
        by_title: dict[str, list[Category]] = defaultdict(list)
        for category in categories:
            by_title[category.title.strip().casefold()].append(category)
        return [
            "duplicate category title "
            f'"{items[0].title}": {", ".join(str(item.id) for item in items)}'
            for items in by_title.values()
            if len(items) > 1
        ]

    def _check_image_paths(self, records, kind: str) -> list[str]:
        expected_folder = EXPECTED_IMAGE_FOLDERS[kind]
        issues = []
        for record in records:
            label = f'{kind} {record.id} ("{getattr(record, "title", "")}")'
            image_name = str(record.image or "").strip()
            if not image_name:
                issues.append(f"{label}: image path is empty.")
                continue
            path = PurePosixPath(image_name)
            if (
                image_name.startswith("/")
                or "\\" in image_name
                or ".." in path.parts
                or not path.parts
                or path.parts[0] != expected_folder
            ):
                issues.append(
                    f"{label}: image path {image_name!r} is not a safe path "
                    f"under {expected_folder}/."
                )
        return issues
