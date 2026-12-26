"""Public media proxy backed by Django storage."""

import mimetypes
from io import BytesIO
from pathlib import PurePosixPath

from django.core.files.storage import default_storage
from django.http import Http404, HttpResponse
from django.views.decorators.http import require_safe
from PIL import Image

ALLOWED_MEDIA_FOLDERS = {"category_images", "product_images"}
FORMAT_CONTENT_TYPES = {
    "AVIF": "image/avif",
    "GIF": "image/gif",
    "JPEG": "image/jpeg",
    "PNG": "image/png",
    "WEBP": "image/webp",
}


def detect_content_type(data: bytes, fallback_name: str) -> str:
    try:
        with Image.open(BytesIO(data)) as image:
            content_type = FORMAT_CONTENT_TYPES.get(image.format or "")
            if content_type:
                return content_type
    except Exception:
        pass
    return mimetypes.guess_type(fallback_name)[0] or "application/octet-stream"


@require_safe
def media_proxy(request, path):
    normalized = PurePosixPath(path)
    if (
        not normalized.parts
        or ".." in normalized.parts
        or normalized.parts[0] not in ALLOWED_MEDIA_FOLDERS
    ):
        raise Http404

    storage_name = normalized.as_posix()
    try:
        with default_storage.open(storage_name, "rb") as stored_file:
            data = stored_file.read()
    except FileNotFoundError, OSError:
        raise Http404 from None

    response = HttpResponse(
        data,
        content_type=detect_content_type(data, storage_name),
    )
    response["Content-Length"] = str(len(data))
    response["Cache-Control"] = "public, max-age=86400, s-maxage=86400"
    return response
