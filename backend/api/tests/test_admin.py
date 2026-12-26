from django.test import SimpleTestCase

from api.models import Category, Product


class AdminImagePreviewTests(SimpleTestCase):
    def test_category_image_preview_escapes_and_renders(self):
        category = Category(title="Ropa", image="category_images/ropa.jpg")

        html = category.mostrar_imagen()

        self.assertIn("<img", html)
        self.assertIn(category.image.url, html)
        self.assertIn('alt=""', html)

    def test_product_image_preview_without_image(self):
        product = Product(title="Sin imagen")

        self.assertEqual(product.mostrar_imagen(), "Sin imagen")

    def test_category_image_preview_without_image(self):
        category = Category(title="Sin imagen")

        self.assertEqual(category.mostrar_imagen(), "Sin imagen")
