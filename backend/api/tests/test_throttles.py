from io import BytesIO

from django.conf import settings as django_settings
from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from PIL import Image
from rest_framework import status

from api.tests.base import CatalogTestCase

_image_buffer = BytesIO()
Image.new("RGB", (1, 1), "white").save(_image_buffer, format="PNG")
TINY_PNG = _image_buffer.getvalue()
API_KEY = "test-api-key"
AUTH_HEADER = {"HTTP_X_API_KEY": API_KEY}


def throttle_settings(public_rate: str, write_rate: str) -> dict:
    return {
        **django_settings.REST_FRAMEWORK,
        "DEFAULT_THROTTLE_RATES": {
            "public_read": public_rate,
            "api_write": write_rate,
        },
    }


@override_settings(BACKEND_API_KEY=API_KEY)
class ThrottleTests(CatalogTestCase):
    def setUp(self):
        super().setUp()
        cache.clear()
        self.addCleanup(cache.clear)

    def _category_upload(self):
        return {
            "title": "Categoría limitada",
            "image": SimpleUploadedFile("cat.png", TINY_PNG, content_type="image/png"),
            "is_active": True,
        }

    @override_settings(REST_FRAMEWORK=throttle_settings("2/min", "100/min"))
    def test_public_reads_are_throttled(self):
        for _ in range(2):
            response = self.client.get("/api/v1/products/")
            self.assertEqual(response.status_code, status.HTTP_200_OK)

        throttled = self.client.get("/api/v1/products/")

        self.assertEqual(throttled.status_code, status.HTTP_429_TOO_MANY_REQUESTS)
        self.assertIn("Retry-After", throttled)

    @override_settings(REST_FRAMEWORK=throttle_settings("100/min", "1/min"))
    def test_api_key_writes_are_throttled(self):
        first = self.client.post(
            "/api/v1/categories/", self._category_upload(), **AUTH_HEADER
        )
        self.assertEqual(first.status_code, status.HTTP_201_CREATED)

        second = self.client.post(
            "/api/v1/categories/", self._category_upload(), **AUTH_HEADER
        )

        self.assertEqual(second.status_code, status.HTTP_429_TOO_MANY_REQUESTS)
