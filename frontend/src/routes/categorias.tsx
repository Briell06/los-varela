import { createFileRoute } from "@tanstack/react-router";
import {
	CategoriesPage,
	CategoriesPageError,
} from "#/components/pages/categories-page";
import { categoriesQueryOptions } from "#/lib/api/categories";

export const Route = createFileRoute("/categorias")({
	head: () => ({
		meta: [
			{ title: "Categorías | Los Varela" },
			{
				name: "description",
				content:
					"Explora las categorías de Los Varela y encuentra productos por tipo: alimentos, belleza, hogar, moda, tecnología y más.",
			},
		],
	}),
	loader: async ({ context }) => {
		await context.queryClient.query(categoriesQueryOptions());
	},
	component: CategoriesPage,
	errorComponent: CategoriesPageError,
});
