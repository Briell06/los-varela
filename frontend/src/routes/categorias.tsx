import { createFileRoute } from "@tanstack/react-router";
import { CategoriesPage } from "#/components/pages/categories-page";
import { categoriesQueryOptions } from "#/lib/api";

export const Route = createFileRoute("/categorias")({
	loader: async ({ context }) => {
		await context.queryClient.query(categoriesQueryOptions());
	},
	component: CategoriesPage,
});
