from rest_framework import viewsets

from api.filters import ProductFilter
from api.models import Category, Product
from api.serializer import CategorySerializer, ProductSerializer

# Create your views here.


class CategoryViewSet(viewsets.ModelViewSet):
    serializer_class = CategorySerializer
    queryset = Category.objects.filter(is_active=True).order_by("title")


class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer
    queryset = (
        Product.objects.filter(is_active=True)
        .select_related("category")
        .order_by("-updated_at")
    )
    filterset_class = ProductFilter
    search_fields = ("title", "description", "category__title")
    ordering_fields = ("price", "created_at", "updated_at")
    ordering = ["-updated_at"]
