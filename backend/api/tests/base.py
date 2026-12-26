from datetime import timedelta
from decimal import Decimal

from django.utils import timezone
from rest_framework.test import APITestCase

from api.models import Category, Product


class CatalogTestCase(APITestCase):
    @classmethod
    def setUpTestData(cls):
        cls.category_ropa = Category.objects.create(
            title="Ropa", image="category_images/ropa.jpg"
        )
        cls.category_hogar = Category.objects.create(
            title="Hogar", image="category_images/hogar.jpg"
        )
        cls.category_inactiva = Category.objects.create(
            title="Inactiva",
            image="category_images/inactiva.jpg",
            is_active=False,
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
