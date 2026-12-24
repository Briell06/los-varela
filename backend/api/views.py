from rest_framework import viewsets

from api.filters import ProductFilter
from api.models import Category, Product
from api.serializer import CategorySerializer, ProductSerializer

# Create your views here.


class CategoryViewSet(viewsets.ModelViewSet):
    serializer_class = CategorySerializer
    queryset = Category.objects.all().order_by("title")

    def get_queryset(self):
        queryset = super().get_queryset()
        include_inactive = self.request.query_params.get(
            "include_inactive", ""
        ).lower() in {"1", "true", "yes"}
        if not include_inactive:
            queryset = queryset.filter(is_active=True)
        return queryset


class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer
    queryset = (
        Product.objects.all()
        .select_related("category")
        .order_by("-updated_at")
    )
    filterset_class = ProductFilter
    search_fields = ("title", "description", "category__title")
    ordering_fields = ("price", "title", "created_at", "updated_at")
    ordering = ["-updated_at"]

    def get_queryset(self):
        queryset = super().get_queryset()
        include_inactive = self.request.query_params.get(
            "include_inactive", ""
        ).lower() in {"1", "true", "yes"}
        if not include_inactive:
            queryset = queryset.filter(is_active=True)
        return queryset
