from django.db.models import ProtectedError
from drf_spectacular.utils import extend_schema
from rest_framework import viewsets

from api.exceptions import Conflict
from api.filters import ProductFilter
from api.models import Category, Product
from api.serializers import CategorySerializer, ProductSerializer
from api.utils import include_inactive_requested


class ActiveQuerysetMixin:
    # Filter out inactive records unless the request asks for them.

    def get_queryset(self):
        queryset = super().get_queryset()
        if not include_inactive_requested(self.request):
            queryset = queryset.active()
        return queryset

    @extend_schema(auth=[])
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)

    @extend_schema(auth=[])
    def retrieve(self, request, *args, **kwargs):
        return super().retrieve(request, *args, **kwargs)


class CategoryViewSet(ActiveQuerysetMixin, viewsets.ModelViewSet):
    serializer_class = CategorySerializer
    queryset = Category.objects.all()

    def perform_destroy(self, instance):
        try:
            instance.delete()
        except ProtectedError:
            raise Conflict(
                "No se puede eliminar la categoría mientras tenga productos "
                "asociados. Elimina primero sus productos."
            ) from None


class ProductViewSet(ActiveQuerysetMixin, viewsets.ModelViewSet):
    serializer_class = ProductSerializer
    queryset = Product.objects.select_related("category")
    filterset_class = ProductFilter
    search_fields = ("title", "description", "category__title")
    ordering_fields = ("price", "title", "created_at", "updated_at")
    ordering = ["-updated_at"]
