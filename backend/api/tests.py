from datetime import timedelta
from decimal import Decimal

from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from api.models import Category, Product


class ProductAPITests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        cls.category_ropa = Category.objects.create(
            title="Ropa", image="category_images/ropa.jpg"
        )
        cls.category_hogar = Category.objects.create(
            title="Hogar", image="category_images/hogar.jpg"
        )

        now = timezone.now()
        cls.camisa = Product.objects.create(
            title="Camisa de algodón",
            slug="camisa-de-algodon",
            description="Camisa ligera para el día a día",
            price=Decimal("100.00"),
            fake_price=Decimal("150.00"),
            image="product_images/camisa.jpg",
            category=cls.category_ropa,
        )
        cls.pantalon = Product.objects.create(
            title="Pantalón de mezclilla",
            slug="pantalon-de-mezclilla",
            description="Pantalón resistente para trabajo",
            price=Decimal("250.00"),
            image="product_images/pantalon.jpg",
            category=cls.category_ropa,
        )
        cls.lampara = Product.objects.create(
            title="Lámpara de mesa",
            slug="lampara-de-mesa",
            description="Lámpara cálida para sala",
            price=Decimal("180.00"),
            image="product_images/lampara.jpg",
            category=cls.category_hogar,
        )
        cls.producto_inactivo = Product.objects.create(
            title="Camisa oculta",
            slug="camisa-oculta",
            description="No debe aparecer en el catálogo",
            price=Decimal("50.00"),
            image="product_images/oculta.jpg",
            category=cls.category_ropa,
            is_active=False,
        )

        Product.objects.filter(pk=cls.camisa.pk).update(
            created_at=now - timedelta(days=3)
        )
        Product.objects.filter(pk=cls.lampara.pk).update(
            created_at=now - timedelta(days=2)
        )
        Product.objects.filter(pk=cls.pantalon.pk).update(
            created_at=now - timedelta(days=1)
        )
        Product.objects.filter(pk=cls.producto_inactivo.pk).update(
            created_at=now - timedelta(days=4)
        )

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

        response = self.client.get("/products/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        self.assertEqual(data["count"], 16)
        self.assertEqual(len(data["results"]), 12)
        self.assertIsNotNone(data["next"])
        self.assertIsNone(data["previous"])

        second_page = self.client.get("/products/?page=2")
        self.assertEqual(second_page.status_code, status.HTTP_200_OK)
        second_data = second_page.json()
        self.assertEqual(second_data["count"], 16)
        self.assertEqual(len(second_data["results"]), 4)
        self.assertIsNone(second_data["next"])
        self.assertIsNotNone(second_data["previous"])

        returned_ids = {
            product["id"]
            for product in data["results"] + second_data["results"]
        }
        self.assertEqual(len(returned_ids), 16)

    def test_invalid_page_returns_not_found(self):
        response = self.client.get("/products/?page=999")

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_list_only_includes_active_products(self):
        response = self.client.get("/products/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        titles = {product["title"] for product in response.json()["results"]}
        self.assertEqual(
            titles,
            {"Camisa de algodón", "Pantalón de mezclilla", "Lámpara de mesa"},
        )
        self.assertNotIn(self.producto_inactivo.title, titles)

    def test_filter_by_category(self):
        response = self.client.get(
            "/products/", {"category": str(self.category_ropa.pk)}
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        self.assertEqual(data["count"], 2)
        titles = {product["title"] for product in data["results"]}
        self.assertEqual(titles, {"Camisa de algodón", "Pantalón de mezclilla"})

    def test_filter_by_price_range(self):
        response = self.client.get(
            "/products/", {"min_price": "150.50", "max_price": "249.99"}
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        self.assertEqual(data["count"], 1)
        self.assertEqual(data["results"][0]["title"], "Lámpara de mesa")

    def test_price_range_includes_boundaries(self):
        response = self.client.get(
            "/products/", {"min_price": "100.00", "max_price": "180.00"}
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        titles = {product["title"] for product in response.json()["results"]}
        self.assertEqual(titles, {"Camisa de algodón", "Lámpara de mesa"})

    def test_invalid_price_filter_returns_bad_request(self):
        response = self.client.get("/products/", {"min_price": "abc"})

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_search_by_title_category_and_description(self):
        by_title = self.client.get("/products/", {"search": "camisa"})
        self.assertEqual(by_title.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [product["title"] for product in by_title.json()["results"]],
            ["Camisa de algodón"],
        )

        by_category = self.client.get("/products/", {"search": "Hogar"})
        self.assertEqual(by_category.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [product["title"] for product in by_category.json()["results"]],
            ["Lámpara de mesa"],
        )

        by_description = self.client.get("/products/", {"search": "sala"})
        self.assertEqual(by_description.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [product["title"] for product in by_description.json()["results"]],
            ["Lámpara de mesa"],
        )

    def test_search_excludes_inactive_products(self):
        response = self.client.get("/products/", {"search": "oculta"})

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
            response = self.client.get("/products/", {"search": query})
            self.assertEqual(response.status_code, status.HTTP_200_OK)
            data = response.json()
            self.assertEqual(data["count"], 1)
            self.assertEqual(data["results"][0]["title"], "Plátano macho")

        response = self.client.get("/products/", {"search": "lampara"})
        self.assertEqual(
            [product["title"] for product in response.json()["results"]],
            ["Lámpara de mesa"],
        )

        response = self.client.get("/products/", {"search": "algodon"})
        self.assertEqual(
            [product["title"] for product in response.json()["results"]],
            ["Camisa de algodón"],
        )

    def test_order_by_price(self):
        ascending = self.client.get("/products/", {"ordering": "price"})
        self.assertEqual(ascending.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [product["title"] for product in ascending.json()["results"]],
            ["Camisa de algodón", "Lámpara de mesa", "Pantalón de mezclilla"],
        )

        descending = self.client.get("/products/", {"ordering": "-price"})
        self.assertEqual(descending.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [product["title"] for product in descending.json()["results"]],
            ["Pantalón de mezclilla", "Lámpara de mesa", "Camisa de algodón"],
        )

    def test_order_by_title(self):
        ascending = self.client.get("/products/", {"ordering": "title"})
        self.assertEqual(ascending.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [product["title"] for product in ascending.json()["results"]],
            ["Camisa de algodón", "Lámpara de mesa", "Pantalón de mezclilla"],
        )

        descending = self.client.get("/products/", {"ordering": "-title"})
        self.assertEqual(descending.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [product["title"] for product in descending.json()["results"]],
            ["Pantalón de mezclilla", "Lámpara de mesa", "Camisa de algodón"],
        )

    def test_order_by_created_at(self):
        ascending = self.client.get("/products/", {"ordering": "created_at"})
        self.assertEqual(ascending.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [product["title"] for product in ascending.json()["results"]],
            ["Camisa de algodón", "Lámpara de mesa", "Pantalón de mezclilla"],
        )

        descending = self.client.get("/products/", {"ordering": "-created_at"})
        self.assertEqual(descending.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [product["title"] for product in descending.json()["results"]],
            ["Pantalón de mezclilla", "Lámpara de mesa", "Camisa de algodón"],
        )

    def test_combine_filters_search_and_ordering(self):
        response = self.client.get(
            "/products/",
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

    def test_category_list_does_not_nest_products(self):
        response = self.client.get("/categories/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        self.assertEqual(data["count"], 2)
        for category in data["results"]:
            self.assertNotIn("products", category)

    def test_category_products_are_fetched_from_products_endpoint(self):
        response = self.client.get(
            "/products/", {"category": str(self.category_hogar.pk)}
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        self.assertEqual(data["count"], 1)
        self.assertEqual(data["results"][0]["title"], "Lámpara de mesa")

    def test_product_exposes_category_id(self):
        response = self.client.get(f"/products/{self.camisa.pk}/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        self.assertEqual(data["category"], "Ropa")
        self.assertEqual(data["category_id"], str(self.category_ropa.pk))

    def test_include_inactive_lists_inactive_products_and_categories(self):
        response = self.client.get("/products/", {"include_inactive": "true"})

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.json()["count"], 4)

        detail = self.client.get(
            f"/products/{self.producto_inactivo.pk}/",
            {"include_inactive": "true"},
        )
        self.assertEqual(detail.status_code, status.HTTP_200_OK)
        self.assertFalse(detail.json()["is_active"])
