import yaml
from rest_framework import status
from rest_framework.test import APITestCase


class OpenAPISchemaTests(APITestCase):
    def _schema(self):
        response = self.client.get("/api/schema/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        return yaml.safe_load(response.content)

    def test_schema_exposes_versioned_paths_only(self):
        schema = self._schema()
        paths = schema["paths"]

        self.assertIn("/api/v1/products/", paths)
        self.assertIn("/api/v1/categories/", paths)
        self.assertNotIn("/products/", paths)
        self.assertNotIn("/categories/", paths)

    def test_public_reads_do_not_require_api_key(self):
        paths = self._schema()["paths"]

        for path in (
            "/api/v1/products/",
            "/api/v1/categories/",
            "/api/v1/products/{id}/",
            "/api/v1/categories/{id}/",
        ):
            with self.subTest(path=path):
                get_operation = paths[path]["get"]
                self.assertIn(get_operation.get("security", []), ([], None))

    def test_writes_require_api_key(self):
        paths = self._schema()["paths"]

        self.assertEqual(
            paths["/api/v1/products/"]["post"]["security"],
            [{"ApiKeyAuth": []}],
        )
        for method in ("post", "put", "patch", "delete"):
            with self.subTest(path="/api/v1/categories/", method=method):
                target = (
                    "/api/v1/categories/"
                    if method == "post"
                    else "/api/v1/categories/{id}/"
                )
                self.assertEqual(
                    paths[target][method]["security"],
                    [{"ApiKeyAuth": []}],
                )

    def test_docs_endpoint_is_public(self):
        response = self.client.get("/api/docs/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_django_admin_route_is_removed(self):
        for path in ("/admin/", "/admin/login/"):
            with self.subTest(path=path):
                self.assertEqual(
                    self.client.get(path).status_code, status.HTTP_404_NOT_FOUND
                )
