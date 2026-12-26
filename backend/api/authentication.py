"""API authentication using a server-to-server API key."""

import secrets

from django.conf import settings
from django.contrib.auth.models import AnonymousUser
from drf_spectacular.extensions import OpenApiAuthenticationExtension
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed

API_KEY_HEADER = "X-API-Key"
API_KEY_AUTHENTICATED = object()


class ApiKeyAuthentication(BaseAuthentication):
    """Authenticate admin requests that provide a valid X-API-Key header."""

    def authenticate(self, request):
        provided_key = request.headers.get(API_KEY_HEADER)
        if not provided_key:
            return None

        expected_key = getattr(settings, "BACKEND_API_KEY", "") or ""
        if not expected_key or not secrets.compare_digest(
            provided_key.encode("utf-8"), expected_key.encode("utf-8")
        ):
            raise AuthenticationFailed("Clave de API inválida.")

        return (AnonymousUser(), API_KEY_AUTHENTICATED)

    def authenticate_header(self, request):
        return API_KEY_HEADER


class ApiKeyAuthenticationScheme(OpenApiAuthenticationExtension):
    target_class = "api.authentication.ApiKeyAuthentication"
    name = "ApiKeyAuth"

    def get_security_definition(self, auto_schema):
        return {
            "type": "apiKey",
            "in": "header",
            "name": API_KEY_HEADER,
        }
