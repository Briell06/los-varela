import { createFileRoute } from "@tanstack/react-router";
import { ProductsPage } from "#/components/pages/products-page";
import { productSearchSchema, productsInfiniteQueryOptions } from "#/lib/api";

export const Route = createFileRoute("/productos")({
	validateSearch: productSearchSchema,
	loaderDeps: ({ search }) => ({
		category: search.category,
		search: search.search,
		min_price: search.min_price,
		max_price: search.max_price,
		ordering: search.ordering,
	}),
	loader: async ({ context, deps }) => {
		await context.queryClient.infiniteQuery(productsInfiniteQueryOptions(deps));
	},
	component: ProductsPage,
});
