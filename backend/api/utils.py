"""Shared query parameter helpers."""

TRUE_VALUES = frozenset({"1", "true", "yes", "on"})


def parse_bool(value: str | None, default: bool = False) -> bool:
    if value is None:
        return default
    return str(value).strip().lower() in TRUE_VALUES


def include_inactive_requested(request) -> bool:
    params = getattr(request, "query_params", None)
    if params is None:
        params = request.GET
    return parse_bool(params.get("include_inactive"))
