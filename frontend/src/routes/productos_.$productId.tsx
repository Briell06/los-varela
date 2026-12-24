import { createFileRoute, notFound } from "@tanstack/react-router";
import {
	ProductDetailError,
	ProductDetailNotFound,
	ProductDetailPage,
	ProductDetailSkeleton,
} from "#/components/pages/product-detail-page";
import { idParamsSchema } from "#/lib/api/params";
import { productQueryOptions } from "#/lib/api/products";

function isNotFoundError(error: unknown) {
	if (typeof error !== "object" || error === null || !("status" in error)) {
		return false;
	}

	return (error as { status?: unknown }).status === 404;
}

export const Route = createFileRoute("/productos_/$productId")({
	loader: async ({ context, params }) => {
		const parsedParams = idParamsSchema.safeParse({ id: params.productId });
		if (!parsedParams.success) {
			throw notFound();
		}

		try {
			const product = await context.queryClient.query(
				productQueryOptions(parsedParams.data.id),
			);

			return { product };
		} catch (error) {
			if (isNotFoundError(error)) {
				throw notFound();
			}

			throw error;
		}
	},
	head: ({ loaderData }) => {
		const product = loaderData?.product;
		if (!product) return {};

		const pageTitle = `${product.title} | Los Varela`;

		return {
			meta: [
				{ title: pageTitle },
				{ name: "description", content: product.description },
				{ property: "og:title", content: product.title },
				{ property: "og:description", content: product.description },
				{ property: "og:image", content: product.image },
				{ property: "og:type", content: "product" },
				{ property: "og:locale", content: "es_MX" },
				{ name: "twitter:card", content: "summary_large_image" },
				{ name: "twitter:title", content: product.title },
				{ name: "twitter:description", content: product.description },
				{ name: "twitter:image", content: product.image },
			],
			links: [{ rel: "preload", as: "image", href: product.image }],
			scripts: [
				{
					type: "application/ld+json",
					children: JSON.stringify({
						"@context": "https://schema.org",
						"@type": "Product",
						name: product.title,
						description: product.description,
						image: [product.image],
						category: product.category,
						sku: product.id,
						offers: {
							"@type": "Offer",
							price: product.price,
							priceCurrency: "USD",
							availability: "https://schema.org/InStock",
						},
					}),
				},
			],
		};
	},
	component: ProductDetailPage,
	pendingComponent: ProductDetailSkeleton,
	notFoundComponent: ProductDetailNotFound,
	errorComponent: ProductDetailError,
});
