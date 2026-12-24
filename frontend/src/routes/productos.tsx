import { createFileRoute } from "@tanstack/react-router";
import { ProductsPage } from "#/components/pages/products-page";
import { categoriesQueryOptions } from "#/lib/api/categories";
import { productSearchSchema } from "#/lib/api/params";
import { productsInfiniteQueryOptions } from "#/lib/api/products";

export const Route = createFileRoute("/productos")({
	head: () => ({
		meta: [
			{ title: "Productos | Los Varela" },
			{
				name: "description",
				content:
					"Explora el catálogo de Los Varela: busca productos por nombre y filtra por categoría.",
			},
		],
	}),
	validateSearch: productSearchSchema,
	loaderDeps: ({ search }) => ({
		category: search.category,
		search: search.search,
		min_price: search.min_price,
		max_price: search.max_price,
		ordering: search.ordering,
	}),
	loader: async ({ context, deps }) => {
		await Promise.all([
			context.queryClient.infiniteQuery(productsInfiniteQueryOptions(deps)),
			context.queryClient.query(categoriesQueryOptions()),
		]);
	},
	component: ProductsPage,
});
