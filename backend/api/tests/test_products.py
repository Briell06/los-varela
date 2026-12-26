from decimal import Decimal

from django.db import IntegrityError, transaction
from django.test import override_settings
from rest_framework import status

from api.models import Product
from api.tests.base import CatalogTestCase


class ProductAPITests(CatalogTestCase):
    def test_products_are_paginated(self):
        for index in range(13):
            Product.objects.create(
                title=f"Producto {index}",
                slug=f"producto-{index}",
                description="Producto de prueba para paginación",
                price=Decimal("50.00") + index,
                image="product_images/producto.jpg",
                category=self.category_hogar,
            )

        response = self.client.get("/api/v1/products/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        self.assertEqual(data["count"], 16)
        self.assertEqual(len(data["results"]), 12)
        self.assertIsNotNone(data["next"])
        self.assertIsNone(data["previous"])

        second_page = self.client.get("/api/v1/products/?page=2")
        self.assertEqual(second_page.status_code, status.HTTP_200_OK)
        second_data = second_page.json()
        self.assertEqual(second_data["count"], 16)
        self.assertEqual(len(second_data["results"]), 4)
        self.assertIsNone(second_data["next"])
        self.assertIsNotNone(second_data["previous"])

        returned_ids = {
            product["id"] for product in data["results"] + second_data["results"]
        }
        self.assertEqual(len(returned_ids), 16)

    def test_invalid_page_returns_not_found(self):
        response = self.client.get("/api/v1/products/?page=999")

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_list_only_includes_active_products(self):
        response = self.client.get("/api/v1/products/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        titles = {product["title"] for product in response.json()["results"]}
        self.assertEqual(
            titles,
            {"Camisa de algodón", "Pantalón de mezclilla", "Lámpara de mesa"},
        )
        self.assertNotIn(self.producto_inactivo.title, titles)

    def test_filter_by_category(self):
        response = self.client.get(
            "/api/v1/products/", {"category": str(self.category_ropa.pk)}
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        self.assertEqual(data["count"], 2)
        titles = {product["title"] for product in data["results"]}
        self.assertEqual(titles, {"Camisa de algodón", "Pantalón de mezclilla"})

    def test_filter_by_slug(self):
        response = self.client.get("/api/v1/products/", {"slug": self.camisa.slug})

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        self.assertEqual(data["count"], 1)
        self.assertEqual(data["results"][0]["id"], str(self.camisa.pk))
        self.assertEqual(data["results"][0]["slug"], "camisa-de-algodon")

        missing = self.client.get("/api/v1/products/", {"slug": "no-existe"})
        self.assertEqual(missing.status_code, status.HTTP_200_OK)
        self.assertEqual(missing.json()["count"], 0)

    def test_filter_by_price_range(self):
        response = self.client.get(
            "/api/v1/products/", {"min_price": "150.50", "max_price": "249.99"}
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        self.assertEqual(data["count"], 1)
        self.assertEqual(data["results"][0]["title"], "Lámpara de mesa")

    def test_price_range_includes_boundaries(self):
        response = self.client.get(
            "/api/v1/products/", {"min_price": "100.00", "max_price": "180.00"}
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        titles = {product["title"] for product in response.json()["results"]}
        self.assertEqual(titles, {"Camisa de algodón", "Lámpara de mesa"})

    def test_invalid_price_filter_returns_bad_request(self):
        response = self.client.get("/api/v1/products/", {"min_price": "abc"})

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_search_by_title_category_and_description(self):
        by_title = self.client.get("/api/v1/products/", {"search": "camisa"})
        self.assertEqual(by_title.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [product["title"] for product in by_title.json()["results"]],
            ["Camisa de algodón"],
        )

        by_category = self.client.get("/api/v1/products/", {"search": "Hogar"})
        self.assertEqual(by_category.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [product["title"] for product in by_category.json()["results"]],
            ["Lámpara de mesa"],
        )

        by_description = self.client.get("/api/v1/products/", {"search": "sala"})
        self.assertEqual(by_description.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [product["title"] for product in by_description.json()["results"]],
            ["Lámpara de mesa"],
        )

    def test_search_excludes_inactive_products(self):
        response = self.client.get("/api/v1/products/", {"search": "oculta"})

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.json()["count"], 0)

    def test_search_is_accent_and_case_insensitive(self):
        Product.objects.create(
            title="Plátano macho",
            slug="platano-macho",
            description="Plátano para freír",
            price=Decimal("25.00"),
            image="product_images/platano.jpg",
            category=self.category_hogar,
        )

        for query in ("platano", "PLÁTANO", "Plátano"):
            response = self.client.get("/api/v1/products/", {"search": query})
            self.assertEqual(response.status_code, status.HTTP_200_OK)
            data = response.json()
            self.assertEqual(data["count"], 1)
            self.assertEqual(data["results"][0]["title"], "Plátano macho")

        response = self.client.get("/api/v1/products/", {"search": "lampara"})
        self.assertEqual(
            [product["title"] for product in response.json()["results"]],
            ["Lámpara de mesa"],
        )

        response = self.client.get("/api/v1/products/", {"search": "algodon"})
        self.assertEqual(
            [product["title"] for product in response.json()["results"]],
            ["Camisa de algodón"],
        )

    def test_search_supports_multiple_terms(self):
        response = self.client.get("/api/v1/products/", {"search": "camisa algodon"})

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        self.assertEqual(data["count"], 1)
        self.assertEqual(data["results"][0]["title"], "Camisa de algodón")

    def test_order_by_price(self):
        ascending = self.client.get("/api/v1/products/", {"ordering": "price"})
        self.assertEqual(ascending.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [product["title"] for product in ascending.json()["results"]],
            ["Camisa de algodón", "Lámpara de mesa", "Pantalón de mezclilla"],
        )

        descending = self.client.get("/api/v1/products/", {"ordering": "-price"})
        self.assertEqual(descending.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [product["title"] for product in descending.json()["results"]],
            ["Pantalón de mezclilla", "Lámpara de mesa", "Camisa de algodón"],
        )

    def test_order_by_title(self):
        ascending = self.client.get("/api/v1/products/", {"ordering": "title"})
        self.assertEqual(ascending.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [product["title"] for product in ascending.json()["results"]],
            ["Camisa de algodón", "Lámpara de mesa", "Pantalón de mezclilla"],
        )

        descending = self.client.get("/api/v1/products/", {"ordering": "-title"})
        self.assertEqual(descending.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [product["title"] for product in descending.json()["results"]],
            ["Pantalón de mezclilla", "Lámpara de mesa", "Camisa de algodón"],
        )

    def test_order_by_created_at(self):
        ascending = self.client.get("/api/v1/products/", {"ordering": "created_at"})
        self.assertEqual(ascending.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [product["title"] for product in ascending.json()["results"]],
            ["Camisa de algodón", "Lámpara de mesa", "Pantalón de mezclilla"],
        )

        descending = self.client.get("/api/v1/products/", {"ordering": "-created_at"})
        self.assertEqual(descending.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [product["title"] for product in descending.json()["results"]],
            ["Pantalón de mezclilla", "Lámpara de mesa", "Camisa de algodón"],
        )

    def test_combine_filters_search_and_ordering(self):
        response = self.client.get(
            "/api/v1/products/",
            {
                "category": str(self.category_ropa.pk),
                "min_price": "150",
                "search": "pantalón",
                "ordering": "-price",
            },
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        self.assertEqual(data["count"], 1)
        self.assertEqual(data["results"][0]["title"], "Pantalón de mezclilla")

    def test_category_products_are_fetched_from_products_endpoint(self):
        response = self.client.get(
            "/api/v1/products/", {"category": str(self.category_hogar.pk)}
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        self.assertEqual(data["count"], 1)
        self.assertEqual(data["results"][0]["title"], "Lámpara de mesa")

    def test_product_exposes_category_id(self):
        response = self.client.get(f"/api/v1/products/{self.camisa.pk}/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        self.assertEqual(data["category"], "Ropa")
        self.assertEqual(data["category_id"], str(self.category_ropa.pk))


@override_settings(BACKEND_API_KEY="test-api-key")
class ProductFakePriceValidationTests(CatalogTestCase):
    auth_header = {"HTTP_X_API_KEY": "test-api-key"}

    def test_fake_price_must_be_greater_than_price(self):
        response = self.client.patch(
            f"/api/v1/products/{self.camisa.pk}/",
            {"fake_price": "100.00"},
            format="json",
            **self.auth_header,
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("fake_price", response.json())
        self.assertIn("mayor que el precio", str(response.json()["fake_price"]))

    def test_updating_price_above_existing_fake_price_is_rejected(self):
        response = self.client.patch(
            f"/api/v1/products/{self.camisa.pk}/",
            {"price": "150.00"},
            format="json",
            **self.auth_header,
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("fake_price", response.json())

    def test_valid_fake_price_update_succeeds(self):
        response = self.client.patch(
            f"/api/v1/products/{self.camisa.pk}/",
            {"fake_price": "175.00"},
            format="json",
            **self.auth_header,
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.json()["fake_price"], 175)

    def test_clearing_fake_price_is_allowed(self):
        response = self.client.patch(
            f"/api/v1/products/{self.camisa.pk}/",
            {"fake_price": None},
            format="json",
            **self.auth_header,
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIsNone(response.json()["fake_price"])

    def test_database_constraint_rejects_invalid_fake_price(self):
        with self.assertRaises(IntegrityError):
            with transaction.atomic():
                Product.objects.create(
                    title="Producto inválido",
                    slug="producto-invalido",
                    description="No debe guardarse",
                    price=Decimal("100.00"),
                    fake_price=Decimal("100.00"),
                    image="product_images/invalido.jpg",
                    category=self.category_ropa,
                )
