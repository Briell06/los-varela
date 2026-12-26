from rest_framework import serializers
from rest_framework.relations import StringRelatedField

from api.image_utils import validate_image_file
from api.models import Category, Product


class ImageValidationMixin:
    def validate_image(self, value):
        validate_image_file(value)
        return value


class ProductSerializer(ImageValidationMixin, serializers.ModelSerializer):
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


class CategorySerializer(ImageValidationMixin, serializers.ModelSerializer):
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
