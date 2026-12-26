from django.test import override_settings
from rest_framework import status

from api.models import Category, Product
from api.tests.base import CatalogTestCase


class CategoryAPITests(CatalogTestCase):
    def test_category_list_does_not_nest_products(self):
        response = self.client.get("/api/v1/categories/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        self.assertEqual(data["count"], 2)
        for category in data["results"]:
            self.assertNotIn("products", category)

    def test_category_list_excludes_inactive_by_default(self):
        response = self.client.get("/api/v1/categories/")

        titles = {category["title"] for category in response.json()["results"]}
        self.assertEqual(titles, {"Hogar", "Ropa"})

    def test_categories_are_ordered_by_title(self):
        response = self.client.get("/api/v1/categories/")

        titles = [category["title"] for category in response.json()["results"]]
        self.assertEqual(titles, ["Hogar", "Ropa"])


@override_settings(BACKEND_API_KEY="test-api-key")
class CategoryDeleteTests(CatalogTestCase):
    auth_header = {"HTTP_X_API_KEY": "test-api-key"}

    def test_delete_category_with_products_is_rejected(self):
        response = self.client.delete(
            f"/api/v1/categories/{self.category_ropa.pk}/",
            **self.auth_header,
        )

        self.assertEqual(response.status_code, status.HTTP_409_CONFLICT)
        self.assertIn("productos", response.json()["detail"])
        self.assertTrue(Category.objects.filter(pk=self.category_ropa.pk).exists())
        self.assertTrue(Product.objects.filter(category=self.category_ropa).exists())

    def test_delete_empty_category_succeeds(self):
        category = Category.objects.create(
            title="Vacía", image="category_images/vacia.jpg"
        )

        response = self.client.delete(
            f"/api/v1/categories/{category.pk}/",
            **self.auth_header,
        )

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Category.objects.filter(pk=category.pk).exists())

    def test_delete_category_after_deleting_its_products_succeeds(self):
        Product.objects.filter(category=self.category_ropa).delete()

        response = self.client.delete(
            f"/api/v1/categories/{self.category_ropa.pk}/",
            **self.auth_header,
        )

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Category.objects.filter(pk=self.category_ropa.pk).exists())
