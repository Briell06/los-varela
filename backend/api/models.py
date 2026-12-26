import uuid

from django.db import models
from django.db.models import F
from django.utils.html import format_html


class ActiveQuerySet(models.QuerySet):
    def active(self):
        return self.filter(is_active=True)


class Category(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=100)
    image = models.ImageField(upload_to="category_images/")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_active = models.BooleanField(default=True, verbose_name="Activo")

    objects = ActiveQuerySet.as_manager()

    class Meta:
        ordering = ("title",)
        indexes = [
            models.Index(
                fields=["is_active", "title"],
                name="cat_active_title_idx",
            ),
        ]

    def __str__(self):
        return self.title

    def mostrar_imagen(self):
        if not self.image:
            return "Sin imagen"
        return format_html(
            '<img src="{}" width="100" height="100" alt="" />',
            self.image.url,
        )

    mostrar_imagen.short_description = "Imagen"


class Product(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=100, verbose_name="Nombre del producto")
    slug = models.SlugField(max_length=100, unique=True, verbose_name="Slug")
    description = models.TextField(verbose_name="Descripción del producto")
    fake_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        verbose_name="Precio falso",
        null=True,
        blank=True,
        help_text="No es necesario pasarle un precio falso",
    )
    price = models.DecimalField(max_digits=10, decimal_places=2, verbose_name="Precio")
    image = models.ImageField(
        upload_to="product_images/", verbose_name="Imagen del producto"
    )
    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        verbose_name="Categoría",
        related_name="products",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_active = models.BooleanField(default=True, verbose_name="Activo")

    objects = ActiveQuerySet.as_manager()

    class Meta:
        ordering = ("-updated_at",)
        indexes = [
            models.Index(
                fields=["is_active", "-updated_at"],
                name="prod_active_updated_idx",
            ),
            models.Index(
                fields=["category", "is_active"],
                name="prod_cat_active_idx",
            ),
            models.Index(
                fields=["is_active", "price"],
                name="prod_active_price_idx",
            ),
        ]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(price__gte=0),
                name="product_price_gte_zero",
            ),
            models.CheckConstraint(
                condition=models.Q(fake_price__isnull=True)
                | models.Q(fake_price__gt=F("price")),
                name="product_fake_price_gt_price",
            ),
        ]

    def __str__(self):
        return self.title

    def mostrar_imagen(self):
        if not self.image:
            return "Sin imagen"
        return format_html(
            '<img src="{}" width="100" height="100" alt="" />',
            self.image.url,
        )

    mostrar_imagen.short_description = "Imagen"
