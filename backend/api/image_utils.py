"""Shared image utilities: format sniffing, content types, and validation."""

from io import BytesIO

from django.conf import settings
from django.core.exceptions import ValidationError
from PIL import Image, UnidentifiedImageError

ALLOWED_MEDIA_FOLDERS = frozenset({"category_images", "product_images"})
ALLOWED_IMAGE_FORMATS = {
    "AVIF": "image/avif",
    "GIF": "image/gif",
    "JPEG": "image/jpeg",
    "PNG": "image/png",
    "WEBP": "image/webp",
}
DEFAULT_MAX_IMAGE_UPLOAD_BYTES = 4 * 1024 * 1024


def max_image_upload_bytes() -> int:
    return int(
        getattr(settings, "MAX_IMAGE_UPLOAD_BYTES", DEFAULT_MAX_IMAGE_UPLOAD_BYTES)
    )


def sniff_image_content_type(header: bytes) -> str | None:
    """Detect an allowed image content type from the leading bytes only."""
    if header.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if header.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if header.startswith((b"GIF87a", b"GIF89a")):
        return "image/gif"
    if header[:4] == b"RIFF" and header[8:12] == b"WEBP":
        return "image/webp"
    if header[4:8] == b"ftyp" and (b"avif" in header[8:32] or b"avis" in header[8:32]):
        return "image/avif"
    return None


def detect_image_content_type(data: bytes) -> str | None:
    """Detect an allowed image content type from full or leading image bytes."""
    content_type = sniff_image_content_type(data[:64])
    if content_type:
        return content_type
    try:
        with Image.open(BytesIO(data)) as image:
            return ALLOWED_IMAGE_FORMATS.get(image.format or "")
    except Exception:
        return None


def _size_error(max_bytes: int) -> ValidationError:
    limit_mb = max_bytes / (1024 * 1024)
    return ValidationError(
        f"La imagen supera el tamaño máximo permitido ({limit_mb:g} MB).",
        code="image_too_large",
    )


def _validate_image_stream(stream) -> str:
    try:
        stream.seek(0)
        with Image.open(stream) as image:
            image_format = image.format or ""
            width, height = image.size
            if width <= 0 or height <= 0:
                raise ValidationError(
                    "El archivo no es una imagen válida.", code="invalid_image"
                )
            image.verify()
    except ValidationError:
        raise
    except (
        UnidentifiedImageError,
        Image.DecompressionBombError,
        OSError,
        SyntaxError,
        ValueError,
    ):
        raise ValidationError(
            "El archivo no es una imagen válida.", code="invalid_image"
        ) from None
    finally:
        try:
            stream.seek(0)
        except AttributeError, OSError:
            pass

    content_type = ALLOWED_IMAGE_FORMATS.get(image_format)
    if not content_type:
        raise ValidationError(
            "Formato de imagen no permitido. Usa JPEG, PNG, WEBP, GIF o AVIF.",
            code="invalid_image_format",
        )
    return content_type


def validate_image_file(uploaded_file, *, max_bytes: int | None = None) -> str:
    """Validate an uploaded file: size limit, real image, and allowed format.

    Resets the file pointer back to the start on success and failure.
    """
    limit = max_image_upload_bytes() if max_bytes is None else max_bytes
    size = getattr(uploaded_file, "size", None)
    if size is None:
        try:
            uploaded_file.seek(0, 2)
            size = uploaded_file.tell()
        except AttributeError, OSError:
            size = None
    if isinstance(size, int) and size > limit:
        raise _size_error(limit)
    return _validate_image_stream(uploaded_file)


def validate_image_bytes(data: bytes, *, max_bytes: int | None = None) -> str:
    """Validate image bytes: size limit, real image, and allowed format."""
    limit = max_image_upload_bytes() if max_bytes is None else max_bytes
    if len(data) > limit:
        raise _size_error(limit)
    return _validate_image_stream(BytesIO(data))
