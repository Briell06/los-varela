import { createFileRoute } from "@tanstack/react-router";
import { ProductsPage } from "#/components/pages/products-page";
import { categoriesQueryOptions } from "#/lib/api/categories";
import { productSearchSchema } from "#/lib/api/params";
import { productsInfiniteQueryOptions } from "#/lib/api/products";
import { buildSeoMeta, DEFAULT_OG_IMAGE_ALT } from "#/lib/seo";

const title = "Productos | Los Varela";
const description =
	"Explora el catálogo de Los Varela: busca productos por nombre y filtra por categoría, precio u orden.";

export const Route = createFileRoute("/productos")({
	head: ({ match }) => {
		const { category, search, min_price, max_price, ordering } = match.search;
		const hasActiveFilters =
			category !== undefined ||
			search !== undefined ||
			min_price !== undefined ||
			max_price !== undefined ||
			ordering !== undefined;

		return buildSeoMeta({
			title,
			description,
			path: "/productos",
			imageAlt: DEFAULT_OG_IMAGE_ALT,
			imageWidth: 1024,
			imageHeight: 1024,
			canonical: !hasActiveFilters,
			robots: hasActiveFilters ? "noindex, follow" : undefined,
		});
	},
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
