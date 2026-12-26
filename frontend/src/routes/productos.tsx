import { createFileRoute } from "@tanstack/react-router";
import { ProductsPage } from "#/components/pages/products-page";
import { categoriesQueryOptions } from "#/lib/api/categories";
import { productSearchSchema } from "#/lib/api/params";
import { productsInfiniteQueryOptions } from "#/lib/api/products";
import {
	buildCollectionPageJsonLd,
	buildSeoMeta,
	DEFAULT_OG_IMAGE_ALT,
	jsonLdScript,
} from "#/lib/seo";

const title = "Productos y catálogo | Los Varela";
const description =
	"Explora el catálogo completo de Los Varela: busca productos por nombre y filtra por categoría, precio u orden para encontrar lo que necesitas.";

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
		const [productsData] = await Promise.all([
			context.queryClient.infiniteQuery(productsInfiniteQueryOptions(deps)),
			context.queryClient.query(categoriesQueryOptions()),
		]);

		return {
			seoProducts: (productsData.pages[0]?.results ?? [])
				.slice(0, 12)
				.map((product) => ({
					id: product.id,
					slug: product.slug,
					title: product.title,
				})),
		};
	},
	head: ({ match, loaderData }) => {
		const { category, search, min_price, max_price, ordering } = match.search;
		const hasActiveFilters =
			category !== undefined ||
			search !== undefined ||
			min_price !== undefined ||
			max_price !== undefined ||
			ordering !== undefined;

		const seo = buildSeoMeta({
			title,
			description,
			path: "/productos",
			imageAlt: DEFAULT_OG_IMAGE_ALT,
			imageWidth: 1024,
			imageHeight: 1024,
			canonical: !hasActiveFilters,
			robots: hasActiveFilters ? "noindex, follow" : undefined,
		});

		if (hasActiveFilters) {
			return seo;
		}

		return {
			...seo,
			scripts: [
				jsonLdScript(
					buildCollectionPageJsonLd({
						name: "Productos de Los Varela",
						description,
						path: "/productos",
						breadcrumbs: [
							{ name: "Inicio", path: "/" },
							{ name: "Productos", path: "/productos" },
						],
						items: loaderData?.seoProducts ?? [],
					}),
				),
			],
		};
	},
	component: ProductsPage,
});
