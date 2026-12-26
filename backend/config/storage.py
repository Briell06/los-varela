"""Storage backends for the backend."""

import mimetypes
import posixpath
from io import BytesIO
from urllib.error import HTTPError, URLError
from urllib.parse import quote, urlencode, urljoin
from urllib.request import Request, urlopen

from django.conf import settings
from django.core.files.base import ContentFile
from django.core.files.storage import Storage
from PIL import Image
from storages.backends.s3 import S3Storage

SUPABASE_TIMEOUT_SECONDS = 30
IMAGE_CONTENT_TYPES = {
    "AVIF": "image/avif",
    "GIF": "image/gif",
    "JPEG": "image/jpeg",
    "PNG": "image/png",
    "WEBP": "image/webp",
}


def detect_image_content_type(data: bytes) -> str | None:
    try:
        with Image.open(BytesIO(data)) as image:
            return IMAGE_CONTENT_TYPES.get(image.format or "")
    except Exception:
        return None


class SupabaseS3Storage(S3Storage):
    """S3-compatible storage for Supabase Storage public URLs."""

    def url(self, name, parameters=None, expire=None, http_method=None):
        if not name:
            return ""
        base_url = settings.MEDIA_URL
        if not base_url:
            return super().url(name, parameters, expire, http_method)
        return urljoin(base_url, quote(str(name).lstrip("/"), safe="/"))


class SupabaseStorageError(OSError):
    """Raised when a Supabase Storage API operation fails."""


class SupabaseStorage(Storage):
    """Supabase Storage REST backend authenticated with a service-role key.

    Used when S3-compatible access keys are not configured. The bucket is
    expected to allow public reads for product/category media URLs. All writes
    happen server-side; the service-role key must never reach the browser.
    """

    def __init__(
        self,
        supabase_url,
        bucket_name,
        service_role_key,
        public_base_url=None,
        timeout=SUPABASE_TIMEOUT_SECONDS,
    ):
        self.supabase_url = str(supabase_url).rstrip("/")
        self.bucket_name = bucket_name
        self.service_role_key = service_role_key
        self.public_base_url = (
            str(
                public_base_url if public_base_url is not None else settings.MEDIA_URL
            ).rstrip("/")
            + "/"
        )
        self.timeout = timeout

    def _clean_name(self, name):
        cleaned = posixpath.normpath(str(name).replace("\\", "/")).lstrip("/")
        if (
            not cleaned
            or cleaned in {".", ".."}
            or cleaned.startswith("../")
            or "/../" in f"/{cleaned}/"
        ):
            raise SupabaseStorageError(f"Invalid storage object name: {name!r}")
        return cleaned

    def _object_url(self, name):
        path = quote(self._clean_name(name), safe="/")
        bucket = quote(self.bucket_name, safe="")
        return f"{self.supabase_url}/storage/v1/object/{bucket}/{path}"

    def _headers(self, extra=None):
        headers = {
            "Authorization": f"Bearer {self.service_role_key}",
            "apikey": self.service_role_key,
        }
        if extra:
            headers.update(extra)
        return headers

    def _request(self, request, *, allow_not_found=False):
        try:
            with urlopen(request, timeout=self.timeout) as response:
                return response
        except HTTPError as exc:
            if allow_not_found and exc.code in {400, 404}:
                return None
            detail = exc.read(300).decode("utf-8", errors="replace")
            raise SupabaseStorageError(
                f"Supabase Storage HTTP {exc.code}: {detail}"
            ) from exc
        except URLError as exc:
            raise SupabaseStorageError(
                f"Supabase Storage connection error: {exc.reason}"
            ) from exc

    def _object_request(self, name, method):
        return Request(
            self._object_url(name),
            method=method,
            headers=self._headers(),
        )

    def _is_missing_error(self, exc):
        detail = exc.read(300).decode("utf-8", errors="replace").strip()
        if exc.code == 404:
            return True
        if exc.code == 400:
            return not detail or "not_found" in detail or "NoSuchKey" in detail
        return False

    def url(self, name):
        if not name:
            return ""
        return urljoin(
            self.public_base_url,
            quote(self._clean_name(name), safe="/"),
        )

    def save(self, name, content, max_length=None):
        name = self._clean_name(name)
        if hasattr(content, "chunks"):
            data = b"".join(content.chunks())
        elif hasattr(content, "read"):
            data = content.read()
        else:
            data = bytes(content)

        content_type = (
            detect_image_content_type(data)
            or getattr(content, "content_type", None)
            or mimetypes.guess_type(name)[0]
            or "application/octet-stream"
        )
        request = Request(
            f"{self._object_url(name)}?{urlencode({'upsert': 'true'})}",
            data=data,
            method="POST",
            headers=self._headers(
                {
                    "Content-Type": content_type,
                    "x-upsert": "true",
                }
            ),
        )
        self._request(request)
        return name

    def exists(self, name):
        request = self._object_request(name, "HEAD")
        try:
            with urlopen(request, timeout=self.timeout):
                return True
        except HTTPError as exc:
            if self._is_missing_error(exc):
                return False
            raise SupabaseStorageError(
                f"Supabase Storage HTTP {exc.code} checking {name!r}"
            ) from exc
        except URLError as exc:
            raise SupabaseStorageError(
                f"Supabase Storage connection error: {exc.reason}"
            ) from exc

    def size(self, name):
        request = self._object_request(name, "HEAD")
        try:
            with urlopen(request, timeout=self.timeout) as response:
                length = response.headers.get("Content-Length")
        except HTTPError as exc:
            if self._is_missing_error(exc):
                raise FileNotFoundError(name) from exc
            raise SupabaseStorageError(
                f"Supabase Storage HTTP {exc.code} checking size of {name!r}"
            ) from exc
        except URLError as exc:
            raise SupabaseStorageError(
                f"Supabase Storage connection error: {exc.reason}"
            ) from exc
        if length is None:
            raise SupabaseStorageError(
                f"Supabase Storage did not return Content-Length for {name!r}"
            )
        return int(length)

    def delete(self, name):
        request = Request(
            self._object_url(name),
            method="DELETE",
            headers=self._headers(),
        )
        self._request(request, allow_not_found=True)

    def _open(self, name, mode="rb"):
        if "r" not in mode or "b" not in mode:
            raise ValueError("SupabaseStorage only supports binary read mode.")
        request = self._object_request(name, "GET")
        try:
            with urlopen(request, timeout=self.timeout) as response:
                data = response.read()
        except HTTPError as exc:
            if self._is_missing_error(exc):
                raise FileNotFoundError(name) from exc
            raise SupabaseStorageError(
                f"Supabase Storage HTTP {exc.code} reading {name!r}"
            ) from exc
        except URLError as exc:
            raise SupabaseStorageError(
                f"Supabase Storage connection error: {exc.reason}"
            ) from exc
        return ContentFile(data, name=name)

    def get_available_name(self, name, max_length=None):
        return self._clean_name(name)

    def generate_filename(self, filename):
        return self._clean_name(filename)
