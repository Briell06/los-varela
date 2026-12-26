"""Public media proxy backed by Django storage."""

import mimetypes
from pathlib import PurePosixPath

from django.core.files.storage import default_storage
from django.http import FileResponse, Http404
from django.views.decorators.http import require_safe

from api.image_utils import ALLOWED_MEDIA_FOLDERS, sniff_image_content_type

SNIFF_BYTES = 64


class PrefixedStream:
    """Replay leading bytes before streaming the rest of an unseekable file."""

    def __init__(self, prefix: bytes, stream):
        self._prefix = prefix
        self._stream = stream
        self.name = getattr(stream, "name", "")
        size = getattr(stream, "size", None)
        if isinstance(size, int):
            self.size = size

    def read(self, size=-1):
        if size is None or size < 0:
            data = self._prefix + self._stream.read()
            self._prefix = b""
            return data
        if size == 0:
            return b""
        if self._prefix:
            data = self._prefix[:size]
            self._prefix = self._prefix[size:]
            if len(data) < size:
                data += self._stream.read(size - len(data))
            return data
        return self._stream.read(size)

    def close(self):
        close = getattr(self._stream, "close", None)
        if callable(close):
            close()


def _is_seekable(stream) -> bool:
    seekable = getattr(stream, "seekable", None)
    if callable(seekable):
        try:
            return bool(seekable())
        except Exception:
            return False
    return hasattr(stream, "seek") and hasattr(stream, "tell")


def detect_content_type(header: bytes, fallback_name: str) -> str:
    return (
        sniff_image_content_type(header)
        or mimetypes.guess_type(fallback_name)[0]
        or "application/octet-stream"
    )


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
        stored_file = default_storage.open(storage_name, "rb")
    except FileNotFoundError, OSError:
        raise Http404 from None

    try:
        header = stored_file.read(SNIFF_BYTES)
        if _is_seekable(stored_file):
            stored_file.seek(0)
            stream = stored_file
        else:
            try:
                stored_file.seek(0)
            except AttributeError, OSError:
                stream = PrefixedStream(header, stored_file)
            else:
                stream = stored_file
    except OSError:
        close = getattr(stored_file, "close", None)
        if callable(close):
            close()
        raise Http404 from None

    content_type = detect_content_type(header, storage_name)
    response = FileResponse(stream, content_type=content_type)
    size = getattr(stream, "size", None)
    if isinstance(size, int) and "Content-Length" not in response:
        response["Content-Length"] = str(size)
    response["Cache-Control"] = "public, max-age=86400, s-maxage=86400"
    return response
