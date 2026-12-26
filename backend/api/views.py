from rest_framework import viewsets

from api.filters import ProductFilter
from api.models import Category, Product
from api.serializers import CategorySerializer, ProductSerializer
from api.utils import include_inactive_requested


class ActiveQuerysetMixin:
    """Filter out inactive records unless the request asks for them."""

    def get_queryset(self):
        queryset = super().get_queryset()
        if not include_inactive_requested(self.request):
            queryset = queryset.active()
        return queryset


class CategoryViewSet(ActiveQuerysetMixin, viewsets.ModelViewSet):
    serializer_class = CategorySerializer
    queryset = Category.objects.all()


class ProductViewSet(ActiveQuerysetMixin, viewsets.ModelViewSet):
    serializer_class = ProductSerializer
    queryset = Product.objects.select_related("category")
    filterset_class = ProductFilter
    search_fields = ("title", "description", "category__title")
    ordering_fields = ("price", "title", "created_at", "updated_at")
    ordering = ["-updated_at"]
