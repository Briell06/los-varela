from django.db.models import CharField, F, Q, Value
from django.db.models.functions import Coalesce, Lower, Replace
from django_filters import rest_framework as filters
from rest_framework.filters import SearchFilter

from api.models import Product

ACCENT_REPLACEMENTS = {
    "á": "a",
    "à": "a",
    "ä": "a",
    "â": "a",
    "ã": "a",
    "å": "a",
    "é": "e",
    "è": "e",
    "ë": "e",
    "ê": "e",
    "í": "i",
    "ì": "i",
    "ï": "i",
    "î": "i",
    "ó": "o",
    "ò": "o",
    "ö": "o",
    "ô": "o",
    "õ": "o",
    "ú": "u",
    "ù": "u",
    "ü": "u",
    "û": "u",
    "ñ": "n",
    "ç": "c",
    "ý": "y",
    "ÿ": "y",
}


def _build_sql_replacements() -> tuple[tuple[str, str], ...]:
    replacements: list[tuple[str, str]] = []
    for source, target in ACCENT_REPLACEMENTS.items():
        replacements.append((source, target))
        upper = source.upper()
        if upper != source:
            replacements.append((upper, target))
    return tuple(replacements)


SQL_REPLACEMENTS = _build_sql_replacements()


def normalize_search_text(value: str) -> str:
    return "".join(ACCENT_REPLACEMENTS.get(char, char) for char in value.casefold())


def normalized_field_expression(field_name: str):
    expression = Lower(Coalesce(F(field_name), Value(""), output_field=CharField()))
    for source, target in SQL_REPLACEMENTS:
        expression = Replace(
            expression,
            Value(source),
            Value(target),
            output_field=CharField(),
        )
    return expression


class AccentInsensitiveSearchFilter(SearchFilter):
    """Case- and accent-insensitive search using portable SQL functions.

    Works consistently on SQLite development and Postgres/MySQL production
    without requiring database extensions or schema changes.
    """

    def filter_queryset(self, request, queryset, view):
        search_terms = self.get_search_terms(request)
        search_fields = self.get_search_fields(view, request)
        if not search_terms or not search_fields:
            return queryset

        annotations = {
            f"_search_norm_{index}": normalized_field_expression(field_name)
            for index, field_name in enumerate(search_fields)
        }
        queryset = queryset.alias(**annotations)

        for term in search_terms:
            normalized_term = normalize_search_text(term)
            if not normalized_term:
                continue
            term_query = Q()
            for alias in annotations:
                term_query |= Q(**{f"{alias}__contains": normalized_term})
            queryset = queryset.filter(term_query)

        return queryset


class ProductFilter(filters.FilterSet):
    min_price = filters.NumberFilter(field_name="price", lookup_expr="gte")
    max_price = filters.NumberFilter(field_name="price", lookup_expr="lte")

    class Meta:
        model = Product
        fields = ("category", "slug")
