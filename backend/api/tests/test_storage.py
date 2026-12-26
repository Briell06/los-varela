from io import BytesIO
from unittest.mock import patch
from urllib.error import HTTPError, URLError

from django.core.exceptions import ValidationError
from django.core.files.base import ContentFile
from django.http import Http404
from django.test import RequestFactory, SimpleTestCase, override_settings
from PIL import Image

from api.image_utils import (
    max_image_upload_bytes,
    sniff_image_content_type,
    validate_image_bytes,
    validate_image_file,
)
from api.media import PrefixedStream, media_proxy
from api.utils import include_inactive_requested, parse_bool
from config.storage import (
    SupabaseObjectFile,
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

    @override_settings(MAX_IMAGE_UPLOAD_BYTES=4)
    @patch("config.storage.S3Storage.save")
    def test_s3_save_rejects_oversized_content(self, mock_base_save):
        content = ContentFile(b"12345", name="big.jpg")

        with self.assertRaises(SupabaseStorageError):
            self._storage().save("product_images/big.jpg", content)

        mock_base_save.assert_not_called()

    @override_settings(MAX_IMAGE_UPLOAD_BYTES=10)
    @patch("config.storage.S3Storage.save", return_value="product_images/ok.jpg")
    def test_s3_save_allows_content_within_limit(self, mock_base_save):
        content = ContentFile(b"1234", name="ok.jpg")

        saved = self._storage().save("product_images/ok.jpg", content)

        self.assertEqual(saved, "product_images/ok.jpg")
        mock_base_save.assert_called_once()


class FakeResponse:
    def __init__(self, body=b"", headers=None):
        self.body = body
        self.headers = headers or {}
        self.closed = False

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc, traceback):
        self.close()
        return False

    def read(self, size=-1):
        if size is None or size < 0:
            chunk = self.body
            self.body = b""
            return chunk
        chunk = self.body[:size]
        self.body = self.body[size:]
        return chunk

    def close(self):
        self.closed = True


class SupabaseRestStorageTests(SimpleTestCase):
    def _storage(self):
        return SupabaseStorage(
            supabase_url="https://example.supabase.co",
            bucket_name="media",
            service_role_key="service-role-secret",
            public_base_url="https://los-varela-api.vercel.app/media/",
        )

    def test_url_uses_public_proxy_base(self):
        self.assertEqual(
            self._storage().url("product_images/camisa azul.webp"),
            "https://los-varela-api.vercel.app/media/product_images/camisa%20azul.webp",
        )

    def test_clean_name_rejects_parent_directory(self):
        with self.assertRaises(SupabaseStorageError):
            self._storage().url("../secret.txt")
        with self.assertRaises(SupabaseStorageError):
            self._storage().url("..")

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
        response = FakeResponse(body=b"file-body", headers={"Content-Length": "9"})
        mock_urlopen.return_value = response

        opened = self._storage().open("category_images/ropa.jpg", "rb")

        self.assertIsInstance(opened, SupabaseObjectFile)
        self.assertEqual(opened.size, 9)
        self.assertEqual(opened.read(4), b"file")
        self.assertEqual(opened.read(), b"-body")
        opened.close()
        self.assertTrue(response.closed)

    @override_settings(MAX_IMAGE_UPLOAD_BYTES=4)
    @patch("config.storage.urlopen")
    def test_save_rejects_oversized_content(self, mock_urlopen):
        with self.assertRaises(SupabaseStorageError):
            self._storage().save(
                "product_images/big.jpg",
                ContentFile(b"12345", name="big.jpg"),
            )

        mock_urlopen.assert_not_called()

    @patch("config.storage.urlopen")
    def test_save_detects_actual_image_content_type(self, mock_urlopen):
        mock_urlopen.return_value = FakeResponse()
        buffer = BytesIO()
        Image.new("RGB", (2, 2), "white").save(buffer, format="JPEG")

        self._storage().save(
            "product_images/mislabeled.png",
            ContentFile(buffer.getvalue(), name="mislabeled.png"),
        )

        request = mock_urlopen.call_args.args[0]
        self.assertEqual(request.get_header("Content-type"), "image/jpeg")

    @patch("config.storage.urlopen")
    def test_connection_error_is_wrapped(self, mock_urlopen):
        mock_urlopen.side_effect = URLError("offline")

        with self.assertRaises(SupabaseStorageError):
            self._storage().exists("category_images/ropa.jpg")


class MediaProxyTests(SimpleTestCase):
    def _jpeg(self):
        buffer = BytesIO()
        Image.new("RGB", (2, 2), "white").save(buffer, format="JPEG")
        return buffer.getvalue()

    def _png(self):
        buffer = BytesIO()
        Image.new("RGB", (2, 2), "white").save(buffer, format="PNG")
        return buffer.getvalue()

    @patch("api.media.default_storage.open")
    def test_proxy_returns_image_with_detected_type(self, mock_open):
        mock_open.return_value = BytesIO(self._jpeg())
        request = RequestFactory().get("/media/product_images/mislabeled.png")

        response = media_proxy(request, "product_images/mislabeled.png")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response["Content-Type"], "image/jpeg")
        self.assertEqual(
            response["Cache-Control"], "public, max-age=86400, s-maxage=86400"
        )

    @patch("api.media.default_storage.open")
    def test_proxy_streams_unseekable_storage_without_buffering(self, mock_open):
        data = self._png() + b"x" * 20_000

        class TrackingStream:
            name = "product_images/foto.png"
            size = len(data)

            def __init__(self):
                self._buffer = BytesIO(data)
                self.read_sizes = []
                self.closed = False

            def read(self, size=-1):
                self.read_sizes.append(size)
                return self._buffer.read(size)

            def close(self):
                self.closed = True
                self._buffer.close()

        stream = TrackingStream()
        mock_open.return_value = stream
        request = RequestFactory().get("/media/product_images/foto.png")

        response = media_proxy(request, "product_images/foto.png")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response["Content-Type"], "image/png")
        self.assertEqual(response["Content-Length"], str(len(data)))
        self.assertEqual(stream.read_sizes, [64])

        body = b"".join(response.streaming_content)
        self.assertEqual(body, data)
        self.assertTrue(all(0 < size <= 4096 for size in stream.read_sizes[1:]))
        response.close()
        self.assertTrue(stream.closed)

    @patch("api.media.default_storage.open")
    def test_proxy_supports_head_requests(self, mock_open):
        mock_open.return_value = BytesIO(self._jpeg())
        request = RequestFactory().head("/media/product_images/mislabeled.png")

        response = media_proxy(request, "product_images/mislabeled.png")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response["Content-Type"], "image/jpeg")

    @patch("api.media.default_storage.open")
    def test_proxy_returns_404_for_missing_file(self, mock_open):
        mock_open.side_effect = FileNotFoundError("missing")
        request = RequestFactory().get("/media/product_images/missing.jpg")

        with self.assertRaises(Http404):
            media_proxy(request, "product_images/missing.jpg")

    @patch("api.media.default_storage.open")
    def test_proxy_returns_404_when_reading_fails(self, mock_open):
        class BrokenStream:
            name = "product_images/broken.jpg"

            def read(self, size=-1):
                raise OSError("broken")

            def close(self):
                pass

        mock_open.return_value = BrokenStream()
        request = RequestFactory().get("/media/product_images/broken.jpg")

        with self.assertRaises(Http404):
            media_proxy(request, "product_images/broken.jpg")

    def test_proxy_rejects_disallowed_paths(self):
        request = RequestFactory().get("/media/other/secret.jpg")

        for path in ("other/secret.jpg", "product_images/../secret.jpg", ""):
            with self.assertRaises(Http404):
                media_proxy(request, path)


class PrefixedStreamTests(SimpleTestCase):
    def test_replays_prefix_then_streams_remaining_bytes(self):
        stream = PrefixedStream(b"abc", BytesIO(b"defgh"))
        stream.size = 8

        self.assertEqual(stream.read(2), b"ab")
        self.assertEqual(stream.read(3), b"cde")
        self.assertEqual(stream.read(), b"fgh")

    def test_read_returns_empty_for_zero_size(self):
        stream = PrefixedStream(b"abc", BytesIO(b"def"))

        self.assertEqual(stream.read(0), b"")


class ImageUtilsTests(SimpleTestCase):
    def _image_bytes(self, image_format):
        buffer = BytesIO()
        Image.new("RGB", (2, 2), "white").save(buffer, format=image_format)
        return buffer.getvalue()

    def test_sniff_detects_supported_headers(self):
        self.assertEqual(sniff_image_content_type(b"\xff\xd8\xff\xe0"), "image/jpeg")
        self.assertEqual(
            sniff_image_content_type(b"\x89PNG\r\n\x1a\nrest"), "image/png"
        )
        self.assertEqual(sniff_image_content_type(b"GIF89a..."), "image/gif")
        self.assertEqual(
            sniff_image_content_type(b"RIFF\x00\x00\x00\x00WEBPVP8 "), "image/webp"
        )
        self.assertEqual(
            sniff_image_content_type(b"\x00\x00\x00\x1cftypavif"), "image/avif"
        )
        self.assertIsNone(sniff_image_content_type(b"not-an-image"))

    def test_validate_accepts_supported_formats(self):
        for image_format in ("PNG", "JPEG", "WEBP", "GIF"):
            with self.subTest(image_format=image_format):
                data = self._image_bytes(image_format)
                content_type = validate_image_bytes(data)
                self.assertTrue(content_type.startswith("image/"))

    def test_validate_rejects_unsupported_format(self):
        data = self._image_bytes("BMP")

        with self.assertRaisesMessage(
            ValidationError, "Formato de imagen no permitido"
        ):
            validate_image_bytes(data)

    def test_validate_rejects_invalid_bytes(self):
        with self.assertRaisesMessage(ValidationError, "no es una imagen válida"):
            validate_image_bytes(b"not-an-image")

    def test_validate_rejects_oversized_data(self):
        data = self._image_bytes("PNG")

        with self.assertRaisesMessage(ValidationError, "tamaño máximo"):
            validate_image_bytes(data, max_bytes=len(data) - 1)

    def test_validate_file_resets_pointer(self):
        data = self._image_bytes("PNG")
        stream = BytesIO(data)
        stream.seek(10)

        validate_image_file(stream)

        self.assertEqual(stream.tell(), 0)

    def test_max_upload_bytes_setting(self):
        self.assertEqual(max_image_upload_bytes(), 4 * 1024 * 1024)
        with override_settings(MAX_IMAGE_UPLOAD_BYTES=123):
            self.assertEqual(max_image_upload_bytes(), 123)
