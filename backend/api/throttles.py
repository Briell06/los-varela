from django.core.exceptions import ImproperlyConfigured
from rest_framework.permissions import SAFE_METHODS
from rest_framework.settings import api_settings
from rest_framework.throttling import SimpleRateThrottle

from api.authentication import API_KEY_AUTHENTICATED
from api.utils import include_inactive_requested


class DynamicRateThrottle(SimpleRateThrottle):
    """SimpleRateThrottle whose rate follows the current DRF settings."""

    def get_rate(self):
        rates = api_settings.DEFAULT_THROTTLE_RATES or {}
        try:
            return rates[self.scope]
        except KeyError as exc:
            raise ImproperlyConfigured(
                f"No default throttle rate set for {self.scope!r} scope."
            ) from exc


class PublicReadRateThrottle(DynamicRateThrottle):
    scope = "public_read"

    def get_cache_key(self, request, view):
        if request.method not in SAFE_METHODS or request.auth is not None:
            return None
        return self.cache_format % {
            "scope": self.scope,
            "ident": self.get_ident(request),
        }


class ApiWriteRateThrottle(DynamicRateThrottle):
    scope = "api_write"

    def get_cache_key(self, request, view):
        if request.auth is not API_KEY_AUTHENTICATED:
            return None
        if request.method in SAFE_METHODS and not include_inactive_requested(request):
            return None
        return self.cache_format % {
            "scope": self.scope,
            "ident": self.get_ident(request),
        }
