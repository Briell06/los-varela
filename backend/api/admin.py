from django.contrib import admin

from api.models import Category, Product

admin.site.site_header = "Los Varela"
admin.site.site_title = "Los Varela"
admin.site.index_title = "Los Varela"


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("title", "mostrar_imagen", "is_active")
    list_filter = ("is_active",)
    search_fields = ("title",)
    readonly_fields = ("created_at", "updated_at")


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "mostrar_imagen",
        "price",
        "category",
        "is_active",
    )
    list_filter = ("is_active", "category__title")
    list_select_related = ("category",)
    search_fields = ("title", "price", "category__title")
    prepopulated_fields = {"slug": ("title",)}
    readonly_fields = ("created_at", "updated_at")
