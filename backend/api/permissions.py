"""API permission classes."""

from rest_framework.permissions import SAFE_METHODS, BasePermission

from api.authentication import API_KEY_AUTHENTICATED
from api.utils import include_inactive_requested


class IsPublicReadOrApiKey(BasePermission):
    """Allow public active reads; require the API key for writes/admin reads."""

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS and not include_inactive_requested(request):
            return True
        return request.auth is API_KEY_AUTHENTICATED
