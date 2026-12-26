from rest_framework import status

from api.tests.base import CatalogTestCase


class CategoryAPITests(CatalogTestCase):
    def test_category_list_does_not_nest_products(self):
        response = self.client.get("/categories/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        self.assertEqual(data["count"], 2)
        for category in data["results"]:
            self.assertNotIn("products", category)

    def test_category_list_excludes_inactive_by_default(self):
        response = self.client.get("/categories/")

        titles = {category["title"] for category in response.json()["results"]}
        self.assertEqual(titles, {"Hogar", "Ropa"})

    def test_categories_are_ordered_by_title(self):
        response = self.client.get("/categories/")

        titles = [category["title"] for category in response.json()["results"]]
        self.assertEqual(titles, ["Hogar", "Ropa"])
