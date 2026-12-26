import json
import shutil
import tempfile
from decimal import Decimal
from io import BytesIO, StringIO
from unittest.mock import patch
from uuid import uuid4

from django.core.files.storage import default_storage
from django.core.management import call_command
from django.core.management.base import CommandError
from django.test import TestCase, override_settings
from PIL import Image

from api.management.commands.audit_catalog import Command as AuditCatalogCommand
from api.models import Category, Product

SOURCE_URL = "https://source.example"
API_KEY = "test-api-key"
_buffer = BytesIO()
Image.new("RGB", (1, 1), "white").save(_buffer, format="PNG")
TINY_PNG = _buffer.getvalue()


class FakeHeaders:
    def get_content_charset(self):
        return "utf-8"


class FakeResponse:
    def __init__(self, payload: bytes):
        self.payload = payload
        self.headers = FakeHeaders()

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc, traceback):
        return False

    def read(self, size: int = -1):
        if size is None or size < 0:
            return self.payload
        return self.payload[:size]


class CommandTestCase(TestCase):
    def setUp(self):
        self.media_dir = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, self.media_dir, ignore_errors=True)
        storage_settings = {
            "default": {
                "BACKEND": "django.core.files.storage.FileSystemStorage",
                "OPTIONS": {"location": self.media_dir},
            },
            "staticfiles": {
                "BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage",
            },
        }
        self.storage_override = override_settings(STORAGES=storage_settings)
        self.storage_override.enable()
        self.addCleanup(self.storage_override.disable)


class SeedCatalogCommandTests(CommandTestCase):
    def test_seed_catalog_loads_fixture_and_media(self):
        stdout = StringIO()
        call_command("seed_catalog", stdout=stdout)

        self.assertEqual(Category.objects.count(), 10)
        self.assertEqual(Product.objects.count(), 50)
        self.assertTrue(default_storage.exists("category_images/alimentos.jpg"))
        self.assertTrue(default_storage.exists("product_images/aceite-de-cocina.webp"))

        second_stdout = StringIO()
        call_command("seed_catalog", stdout=second_stdout)

        self.assertEqual(Category.objects.count(), 10)
        self.assertEqual(Product.objects.count(), 50)
        self.assertIn("already has data", second_stdout.getvalue())


class ImportCatalogCommandTests(CommandTestCase):
    def _source_fixture(self):
        category_active_id = str(uuid4())
        category_inactive_id = str(uuid4())
        product_active_id = str(uuid4())
        product_inactive_id = str(uuid4())

        categories = [
            {
                "id": category_active_id,
                "title": "Ropa",
                "image": f"{SOURCE_URL}/media/category_images/ropa.jpg",
                "is_active": True,
                "created_at": "2024-01-02T03:04:05Z",
                "updated_at": "2024-02-03T04:05:06Z",
            },
            {
                "id": category_inactive_id,
                "title": "Oculta",
                "image": f"{SOURCE_URL}/media/category_images/oculta.jpg",
                "is_active": False,
                "created_at": "2024-01-05T03:04:05Z",
                "updated_at": "2024-02-06T04:05:06Z",
            },
        ]
        inactive_product = {
            "id": product_inactive_id,
            "title": "Camisa oculta",
            "slug": "camisa-oculta",
            "description": "No visible",
            "price": 50,
            "fake_price": None,
            "category": "Oculta",
            "image": f"{SOURCE_URL}/media/product_images/oculta.webp",
            "is_active": False,
            "created_at": "2024-01-06T03:04:05Z",
            "updated_at": "2024-02-07T04:05:06Z",
        }
        active_product = {
            "id": product_active_id,
            "title": "Camisa",
            "slug": "camisa",
            "description": "Camisa de prueba",
            "price": 100.5,
            "fake_price": 150,
            "category": "Ropa",
            "image": f"{SOURCE_URL}/media/product_images/camisa.webp",
            "is_active": True,
            "created_at": "2024-01-03T03:04:05Z",
            "updated_at": "2024-02-04T04:05:06Z",
        }
        # Mirror the legacy API: the products endpoint returns active products
        # without category_id, while categories embed inactive products.
        categories[0]["products"] = [active_product, inactive_product]
        products = [active_product]
        return (
            categories,
            products,
            {
                category_active_id,
                category_inactive_id,
                product_active_id,
                product_inactive_id,
            },
        )

    def _fake_urlopen(self, categories, products):
        responses = {}
        for endpoint, results in (
            ("/categories/", categories),
            ("/products/", products),
        ):
            url = f"{SOURCE_URL}{endpoint}?include_inactive=true"
            responses[url] = json.dumps(
                {
                    "count": len(results),
                    "next": None,
                    "previous": None,
                    "results": results,
                }
            ).encode()
        nested_products = [
            product
            for category in categories
            for product in category.get("products", [])
        ]
        for item in [*categories, *products, *nested_products]:
            responses.setdefault(item["image"], TINY_PNG)

        def urlopen(request, timeout=30):
            url = request.full_url
            if url not in responses:
                raise AssertionError(f"Unexpected request: {url}")
            return FakeResponse(responses[url])

        return urlopen

    def test_import_command_dry_run_does_not_write(self):
        categories, products, _ = self._source_fixture()
        stdout = StringIO()

        with patch(
            "api.management.commands.import_catalog.urlopen",
            side_effect=self._fake_urlopen(categories, products),
        ):
            call_command(
                "import_catalog",
                source_url=SOURCE_URL,
                dry_run=True,
                stdout=stdout,
            )

        self.assertEqual(Category.objects.count(), 0)
        self.assertEqual(Product.objects.count(), 0)
        self.assertIn("Running in dry-run mode", stdout.getvalue())
        self.assertIn("Import summary:", stdout.getvalue())
        self.assertIn("images_validated=4", stdout.getvalue())

    def test_import_command_creates_and_updates_records(self):
        categories, products, ids = self._source_fixture()
        stdout = StringIO()

        with patch(
            "api.management.commands.import_catalog.urlopen",
            side_effect=self._fake_urlopen(categories, products),
        ):
            call_command(
                "import_catalog",
                source_url=SOURCE_URL,
                stdout=stdout,
            )

        self.assertEqual(Category.objects.count(), 2)
        self.assertEqual(Product.objects.count(), 2)
        inactive_product = Product.objects.get(slug="camisa-oculta")
        self.assertFalse(inactive_product.is_active)
        active_product = Product.objects.get(slug="camisa")
        self.assertIn(str(active_product.id), ids)
        self.assertEqual(str(active_product.price), "100.50")
        self.assertEqual(str(active_product.fake_price), "150.00")
        self.assertEqual(
            active_product.created_at.isoformat(),
            "2024-01-03T03:04:05+00:00",
        )
        self.assertEqual(
            active_product.updated_at.isoformat(),
            "2024-02-04T04:05:06+00:00",
        )
        self.assertTrue(default_storage.exists("category_images/ropa.jpg"))
        self.assertTrue(default_storage.exists("product_images/camisa.webp"))

        second_stdout = StringIO()
        with patch(
            "api.management.commands.import_catalog.urlopen",
            side_effect=self._fake_urlopen(categories, products),
        ):
            call_command(
                "import_catalog",
                source_url=SOURCE_URL,
                stdout=second_stdout,
            )

        self.assertEqual(Category.objects.count(), 2)
        self.assertEqual(Product.objects.count(), 2)
        self.assertIn("categories_updated=2", second_stdout.getvalue())
        self.assertIn("products_updated=2", second_stdout.getvalue())
        self.assertIn("images_reused=4", second_stdout.getvalue())

    def test_import_command_reports_missing_image_as_error(self):
        categories, products, _ = self._source_fixture()
        categories[0]["image"] = ""

        with patch(
            "api.management.commands.import_catalog.urlopen",
            side_effect=self._fake_urlopen(categories, products),
        ):
            with self.assertRaises(CommandError):
                call_command(
                    "import_catalog",
                    source_url=SOURCE_URL,
                    stdout=StringIO(),
                    stderr=StringIO(),
                )

    def test_import_requires_http_source_url(self):
        with self.assertRaises(CommandError):
            call_command(
                "import_catalog",
                source_url="file:///tmp/catalog",
                stdout=StringIO(),
            )

    def test_import_rejects_non_http_image_url(self):
        categories, products, _ = self._source_fixture()
        categories[0]["image"] = "file:///etc/passwd"
        stdout = StringIO()
        stderr = StringIO()

        with patch(
            "api.management.commands.import_catalog.urlopen",
            side_effect=self._fake_urlopen(categories, products),
        ):
            with self.assertRaises(CommandError):
                call_command(
                    "import_catalog",
                    source_url=SOURCE_URL,
                    stdout=stdout,
                    stderr=stderr,
                )

        self.assertIn("Unsupported image URL scheme", stderr.getvalue())

    def test_import_rejects_fake_price_not_greater_than_price(self):
        categories, products, _ = self._source_fixture()
        products[0]["fake_price"] = 50
        stdout = StringIO()
        stderr = StringIO()

        with patch(
            "api.management.commands.import_catalog.urlopen",
            side_effect=self._fake_urlopen(categories, products),
        ):
            with self.assertRaises(CommandError):
                call_command(
                    "import_catalog",
                    source_url=SOURCE_URL,
                    stdout=stdout,
                    stderr=stderr,
                )

        self.assertIn("fake_price must be greater than price", stderr.getvalue())
        self.assertFalse(Product.objects.filter(slug="camisa").exists())


class AuditCatalogCommandTests(CommandTestCase):
    def _create_catalog(self):
        category = Category.objects.create(
            title="Ropa", image="category_images/ropa.jpg"
        )
        Product.objects.create(
            title="Camisa",
            slug="camisa",
            description="Camisa de prueba",
            price="100.00",
            fake_price="150.00",
            image="product_images/camisa.jpg",
            category=category,
        )
        Product.objects.create(
            title="Pantalón",
            slug="pantalon",
            description="Pantalón de prueba",
            price="200.00",
            image="product_images/pantalon.jpg",
            category=category,
        )

    def test_audit_passes_for_clean_catalog(self):
        self._create_catalog()
        stdout = StringIO()

        call_command("audit_catalog", stdout=stdout, stderr=StringIO())

        output = stdout.getvalue()
        self.assertIn("Catalog audit passed.", output)
        self.assertNotIn("WARNING:", output)

    def test_check_fake_price_flags_violations(self):
        command = AuditCatalogCommand()
        equal_price = Product(
            id=uuid4(),
            title="Camisa",
            price=Decimal("100.00"),
            fake_price=Decimal("100.00"),
        )
        lower_price = Product(
            id=uuid4(),
            title="Pantalón",
            price=Decimal("200.00"),
            fake_price=Decimal("50.00"),
        )
        valid = Product(
            id=uuid4(),
            title="Válido",
            price=Decimal("100.00"),
            fake_price=Decimal("150.00"),
        )
        no_fake_price = Product(
            id=uuid4(),
            title="Sin precio falso",
            price=Decimal("100.00"),
            fake_price=None,
        )

        issues = command._check_fake_price(
            [equal_price, lower_price, valid, no_fake_price]
        )

        self.assertEqual(len(issues), 2)
        self.assertTrue(any(str(equal_price.id) in issue for issue in issues))
        self.assertTrue(any(str(lower_price.id) in issue for issue in issues))
        self.assertTrue(all("fake_price" in issue for issue in issues))

    def test_audit_fails_when_blocking_issues_exist(self):
        stdout = StringIO()
        stderr = StringIO()

        with patch.object(
            AuditCatalogCommand,
            "_check_fake_price",
            return_value=["product abc: fake_price must be greater than price"],
        ):
            with self.assertRaises(CommandError) as ctx:
                call_command("audit_catalog", stdout=stdout, stderr=stderr)

        self.assertIn("blocking issue", str(ctx.exception))
        self.assertIn("fake_price", stderr.getvalue())

    def test_audit_reports_warnings_without_failing(self):
        category = Category.objects.create(
            title="Ropa", image="category_images/ropa.jpg"
        )
        Category.objects.create(title="ropa", image="other/ropa.jpg")
        Category.objects.create(title="Sin imagen", image="")
        Product.objects.create(
            title="Camisa",
            slug="camisa",
            description="Camisa de prueba",
            price="100.00",
            image="product_images/../secret.jpg",
            category=category,
        )
        stdout = StringIO()
        stderr = StringIO()

        call_command("audit_catalog", stdout=stdout, stderr=stderr)

        output = stdout.getvalue()
        self.assertIn("duplicate category title", output)
        self.assertIn("other/ropa.jpg", output)
        self.assertIn("image path is empty", output)
        self.assertIn("../secret.jpg", output)
        self.assertIn("passed with", output)
        self.assertEqual(stderr.getvalue(), "")
