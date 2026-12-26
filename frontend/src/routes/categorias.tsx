import { createFileRoute } from "@tanstack/react-router";
import {
	CategoriesPage,
	CategoriesPageError,
} from "#/components/pages/categories-page";
import { categoriesQueryOptions } from "#/lib/api/categories";
import {
	buildCollectionPageJsonLd,
	buildSeoMeta,
	DEFAULT_OG_IMAGE_ALT,
	jsonLdScript,
} from "#/lib/seo";

const title = "Categorías de productos | Los Varela";
const description =
	"Explora las categorías de Los Varela: alimentos, belleza, calzado, camisas, cocina, decoración, fragancias, muebles, relojes y tecnología.";

export const Route = createFileRoute("/categorias")({
	head: () => {
		const seo = buildSeoMeta({
			title,
			description,
			path: "/categorias",
			imageAlt: DEFAULT_OG_IMAGE_ALT,
			imageWidth: 1024,
			imageHeight: 1024,
		});

		return {
			...seo,
			scripts: [
				jsonLdScript(
					buildCollectionPageJsonLd({
						name: "Categorías de Los Varela",
						description,
						path: "/categorias",
						breadcrumbs: [
							{ name: "Inicio", path: "/" },
							{ name: "Categorías", path: "/categorias" },
						],
					}),
				),
			],
		};
	},
	loader: async ({ context }) => {
		await context.queryClient.query(categoriesQueryOptions());
	},
	component: CategoriesPage,
	errorComponent: CategoriesPageError,
});
