from rest_framework import serializers
from rest_framework.relations import StringRelatedField

from api.models import Category, Product


class ProductSerializer(serializers.ModelSerializer):
    category = StringRelatedField(read_only=True)
    category_id = serializers.PrimaryKeyRelatedField(
        source="category",
        queryset=Category.objects.all(),
    )

    class Meta:
        model = Product
        fields = (
            "id",
            "title",
            "fake_price",
            "price",
            "category",
            "category_id",
            "image",
            "is_active",
            "slug",
            "description",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = (
            "id",
            "title",
            "image",
            "is_active",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")
