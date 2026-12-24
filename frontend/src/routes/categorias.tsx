import { createFileRoute } from "@tanstack/react-router";
import {
	CategoriesPage,
	CategoriesPageError,
} from "#/components/pages/categories-page";
import { categoriesQueryOptions } from "#/lib/api/categories";
import { buildSeoMeta, DEFAULT_OG_IMAGE_ALT } from "#/lib/seo";

const title = "Categorías | Los Varela";
const description =
	"Explora las categorías de Los Varela y encuentra productos por tipo: alimentos, aseo, bebidas, hogar y más.";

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

		return seo;
	},
	loader: async ({ context }) => {
		await context.queryClient.query(categoriesQueryOptions());
	},
	component: CategoriesPage,
	errorComponent: CategoriesPageError,
});
