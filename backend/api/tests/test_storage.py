from io import BytesIO
from unittest.mock import patch
from urllib.error import HTTPError, URLError

from django.core.files.base import ContentFile
from django.test import SimpleTestCase, override_settings

from api.utils import include_inactive_requested, parse_bool
from config.storage import (
    SupabaseS3Storage,
    SupabaseStorage,
    SupabaseStorageError,
)


class ParseBoolTests(SimpleTestCase):
    def test_truthy_and_falsy_values(self):
        for value in ("1", "true", "TRUE", "yes", "on", " true "):
            self.assertTrue(parse_bool(value), value)
        for value in (None, "", "0", "false", "no", "off", "random"):
            self.assertFalse(parse_bool(value), value)
        self.assertTrue(parse_bool(None, default=True))

    def test_include_inactive_requested_reads_query_params(self):
        class Request:
            query_params = {"include_inactive": "true"}

        self.assertTrue(include_inactive_requested(Request()))


@override_settings(
    MEDIA_URL="https://example.supabase.co/storage/v1/object/public/media/"
)
class SupabaseStorageTests(SimpleTestCase):
    def _storage(self):
        return SupabaseS3Storage(
            bucket_name="media",
            access_key="test-access",
            secret_key="test-secret",
            endpoint_url="https://example.supabase.co/storage/v1/s3",
            region_name="us-east-1",
            addressing_style="path",
            querystring_auth=False,
        )

    def test_public_url_uses_media_url_and_quotes_name(self):
        storage = self._storage()

        self.assertEqual(
            storage.url("product_images/camisa azul.webp"),
            "https://example.supabase.co/storage/v1/object/public/media/"
            "product_images/camisa%20azul.webp",
        )

    def test_empty_name_returns_empty_string(self):
        self.assertEqual(self._storage().url(""), "")


class FakeResponse:
    def __init__(self, body=b"", headers=None):
        self.body = body
        self.headers = headers or {}

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc, traceback):
        return False

    def read(self):
        return self.body


class SupabaseRestStorageTests(SimpleTestCase):
    def _storage(self):
        return SupabaseStorage(
            supabase_url="https://example.supabase.co",
            bucket_name="media",
            service_role_key="service-role-secret",
        )

    def test_url_encodes_object_path(self):
        self.assertEqual(
            self._storage().url("product_images/camisa azul.webp"),
            "https://example.supabase.co/storage/v1/object/public/media/"
            "product_images/camisa%20azul.webp",
        )

    def test_clean_name_rejects_parent_directory(self):
        with self.assertRaises(SupabaseStorageError):
            self._storage().url("../secret.txt")

    @patch("config.storage.urlopen")
    def test_save_uploads_with_service_role_headers(self, mock_urlopen):
        mock_urlopen.return_value = FakeResponse()

        saved = self._storage().save(
            "product_images/camisa.webp",
            ContentFile(b"image-bytes", name="camisa.webp"),
        )

        self.assertEqual(saved, "product_images/camisa.webp")
        request = mock_urlopen.call_args.args[0]
        self.assertEqual(request.get_method(), "POST")
        self.assertEqual(request.data, b"image-bytes")
        self.assertEqual(
            request.full_url,
            "https://example.supabase.co/storage/v1/object/media/"
            "product_images/camisa.webp?upsert=true",
        )
        self.assertEqual(request.headers["Authorization"], "Bearer service-role-secret")
        self.assertEqual(request.headers["Apikey"], "service-role-secret")
        self.assertEqual(request.headers["X-upsert"], "true")

    @patch("config.storage.urlopen")
    def test_exists_and_size_use_authenticated_head(self, mock_urlopen):
        mock_urlopen.return_value = FakeResponse(headers={"Content-Length": "12"})

        storage = self._storage()

        self.assertEqual(storage.size("product_images/camisa.webp"), 12)
        request = mock_urlopen.call_args.args[0]
        self.assertEqual(request.get_method(), "HEAD")
        self.assertTrue(
            request.full_url.endswith("/object/media/product_images/camisa.webp")
        )
        self.assertEqual(request.headers["Authorization"], "Bearer service-role-secret")

    @patch("config.storage.urlopen")
    def test_exists_returns_false_for_404(self, mock_urlopen):
        mock_urlopen.side_effect = HTTPError(
            "https://example.supabase.co/object",
            400,
            "Bad Request",
            {},
            BytesIO(b'{"statusCode":"404","error":"not_found"}'),
        )

        self.assertFalse(self._storage().exists("missing.jpg"))

    @patch("config.storage.urlopen")
    def test_delete_ignores_missing_object(self, mock_urlopen):
        mock_urlopen.side_effect = HTTPError(
            "https://example.supabase.co/object",
            400,
            "Bad Request",
            {},
            BytesIO(b'{"statusCode":"404","error":"not_found"}'),
        )

        self._storage().delete("missing.jpg")
        request = mock_urlopen.call_args.args[0]
        self.assertEqual(request.get_method(), "DELETE")

    @patch("config.storage.urlopen")
    def test_open_reads_object(self, mock_urlopen):
        mock_urlopen.return_value = FakeResponse(body=b"file-body")

        opened = self._storage().open("category_images/ropa.jpg", "rb")

        self.assertEqual(opened.read(), b"file-body")

    @patch("config.storage.urlopen")
    def test_connection_error_is_wrapped(self, mock_urlopen):
        mock_urlopen.side_effect = URLError("offline")

        with self.assertRaises(SupabaseStorageError):
            self._storage().exists("category_images/ropa.jpg")
