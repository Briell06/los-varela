from io import BytesIO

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


@override_settings(BACKEND_API_KEY=API_KEY)
class ApiKeyPermissionTests(CatalogTestCase):
    def _category_upload(self, title="Nueva categoría"):
        return {
            "title": title,
            "image": SimpleUploadedFile("cat.png", TINY_PNG, content_type="image/png"),
            "is_active": True,
        }

    def test_public_active_reads_work_without_key(self):
        self.assertEqual(
            self.client.get("/api/v1/products/").status_code, status.HTTP_200_OK
        )
        self.assertEqual(
            self.client.get("/api/v1/categories/").status_code, status.HTTP_200_OK
        )
        detail = self.client.get(f"/api/v1/products/{self.camisa.pk}/")
        self.assertEqual(detail.status_code, status.HTTP_200_OK)

    def test_writes_without_key_are_rejected(self):
        response = self.client.post("/api/v1/categories/", self._category_upload())

        self.assertIn(
            response.status_code,
            {status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN},
        )
        delete_response = self.client.delete(f"/api/v1/products/{self.camisa.pk}/")
        self.assertIn(
            delete_response.status_code,
            {status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN},
        )

    def test_write_with_invalid_key_is_rejected(self):
        response = self.client.post(
            "/api/v1/categories/",
            self._category_upload(),
            HTTP_X_API_KEY="wrong-key",
        )

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_non_ascii_key_is_rejected(self):
        response = self.client.post(
            "/api/v1/categories/",
            self._category_upload(),
            HTTP_X_API_KEY="cláve-ñ",
        )

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_legacy_unversioned_aliases_remain_supported(self):
        self.assertEqual(self.client.get("/products/").status_code, status.HTTP_200_OK)
        self.assertEqual(
            self.client.get("/categories/").status_code, status.HTTP_200_OK
        )
        detail = self.client.get(f"/products/{self.camisa.pk}/")
        self.assertEqual(detail.status_code, status.HTTP_200_OK)
        protected = self.client.get("/products/", {"include_inactive": "true"})
        self.assertIn(
            protected.status_code,
            {status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN},
        )
        with_key = self.client.get(
            "/products/", {"include_inactive": "true"}, **AUTH_HEADER
        )
        self.assertEqual(with_key.status_code, status.HTTP_200_OK)

    def test_write_with_valid_key_succeeds(self):
        response = self.client.post(
            "/api/v1/categories/",
            self._category_upload(),
            **AUTH_HEADER,
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.json()["title"], "Nueva categoría")

    def test_delete_with_valid_key_succeeds(self):
        response = self.client.delete(
            f"/api/v1/products/{self.camisa.pk}/",
            **AUTH_HEADER,
        )

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)

    def test_include_inactive_requires_key(self):
        without_key = self.client.get("/api/v1/products/", {"include_inactive": "true"})
        self.assertIn(
            without_key.status_code,
            {status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN},
        )

        with_key = self.client.get(
            "/api/v1/products/",
            {"include_inactive": "true"},
            **AUTH_HEADER,
        )
        self.assertEqual(with_key.status_code, status.HTTP_200_OK)
        self.assertEqual(with_key.json()["count"], 4)

    @override_settings(MAX_IMAGE_UPLOAD_BYTES=10)
    def test_oversized_image_upload_is_rejected(self):
        response = self.client.post(
            "/api/v1/categories/",
            self._category_upload(),
            **AUTH_HEADER,
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("tamaño máximo", str(response.json()))

    @override_settings(MAX_IMAGE_UPLOAD_BYTES=10)
    def test_oversized_product_image_upload_is_rejected(self):
        response = self.client.patch(
            f"/api/v1/products/{self.camisa.pk}/",
            {
                "image": SimpleUploadedFile(
                    "cat.png", TINY_PNG, content_type="image/png"
                )
            },
            **AUTH_HEADER,
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("tamaño máximo", str(response.json()))

    def test_unsupported_image_format_is_rejected(self):
        buffer = BytesIO()
        Image.new("RGB", (1, 1), "white").save(buffer, format="BMP")
        payload = self._category_upload()
        payload["image"] = SimpleUploadedFile(
            "cat.bmp", buffer.getvalue(), content_type="image/bmp"
        )

        response = self.client.post("/api/v1/categories/", payload, **AUTH_HEADER)

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("Formato de imagen no permitido", str(response.json()))

    def test_include_inactive_categories_require_key(self):
        response = self.client.get(
            "/api/v1/categories/",
            {"include_inactive": "true"},
            **AUTH_HEADER,
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.json()["count"], 3)

    @override_settings(BACKEND_API_KEY="")
    def test_missing_server_key_fails_closed(self):
        response = self.client.delete(
            f"/api/v1/products/{self.camisa.pk}/",
            HTTP_X_API_KEY="anything",
        )

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
