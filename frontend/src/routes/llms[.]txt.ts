import { createFileRoute } from "@tanstack/react-router";
import { getSiteUrl } from "#/lib/seo";

export const Route = createFileRoute("/llms.txt")({
	server: {
		handlers: {
			GET: async () => {
				const siteUrl = getSiteUrl();
				const body = [
					"# Los Varela",
					"",
					"> Tienda en línea de productos prácticos y duraderos para el hogar y la rutina. La compra se coordina por WhatsApp.",
					"",
					"## Páginas principales",
					"",
					`- [Inicio](${siteUrl}/): Presentación de Los Varela y accesos al catálogo y las categorías.`,
					`- [Productos](${siteUrl}/productos): Catálogo completo con búsqueda, filtros por categoría, precio y orden.`,
					`- [Categorías](${siteUrl}/categorias): Categorías disponibles para explorar el catálogo por tipo de producto.`,
					"",
					"## Recursos",
					"",
					`- [Mapa del sitio](${siteUrl}/sitemap.xml): Lista actualizada de productos activos y páginas principales.`,
					"",
					"## Notas",
					"",
					"- Los precios se muestran en dólares estadounidenses (USD).",
					"- El carrito y el panel de administración no están destinados a la indexación.",
					"",
				].join("\n");

				return new Response(body, {
					headers: {
						"Content-Type": "text/plain; charset=utf-8",
						"Cache-Control": "public, max-age=3600",
					},
				});
			},
		},
	},
});
