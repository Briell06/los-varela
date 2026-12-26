"""OpenAPI schema preprocessing hooks."""

API_PREFIX = "/api/v1/"


def keep_versioned_endpoints_only(endpoints, **kwargs):
    """Hide legacy unversioned alias routes from the canonical schema."""
    return [
        endpoint
        for endpoint in endpoints
        if endpoint[0].startswith(API_PREFIX)
        or endpoint[0].startswith(API_PREFIX.lstrip("/"))
    ]
