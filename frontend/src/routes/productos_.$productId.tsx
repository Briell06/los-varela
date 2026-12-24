import { createFileRoute, notFound } from "@tanstack/react-router";
import {
	ProductDetailError,
	ProductDetailNotFound,
	ProductDetailPage,
	ProductDetailSkeleton,
} from "#/components/pages/product-detail-page";
import { idParamsSchema } from "#/lib/api/params";
import { productQueryOptions } from "#/lib/api/products";
import {
	buildProductBreadcrumbJsonLd,
	buildProductJsonLd,
	buildSeoMeta,
	jsonLdScript,
	truncateSeoText,
} from "#/lib/seo";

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
		if (!product) {
			return buildSeoMeta({
				title: "Producto no encontrado | Los Varela",
				description:
					"El producto que buscas no está disponible o ya no forma parte del catálogo de Los Varela.",
				path: "/productos",
				canonical: false,
				robots: "noindex, follow",
			});
		}

		const path = `/productos/${product.id}`;
		const seo = buildSeoMeta({
			title: `${product.title} | Los Varela`,
			description: truncateSeoText(product.description, 160),
			path,
			image: product.image,
			imageAlt: product.title,
			type: "product",
			product: {
				price: product.price,
				currency: "USD",
				availability: "in stock",
			},
		});

		return {
			meta: seo.meta,
			links: [
				...seo.links,
				{
					rel: "preload",
					as: "image",
					href: product.image,
					fetchPriority: "high",
				},
			],
			scripts: [
				jsonLdScript(buildProductJsonLd(product)),
				jsonLdScript(buildProductBreadcrumbJsonLd(product)),
			],
		};
	},
	component: ProductDetailPage,
	pendingComponent: ProductDetailSkeleton,
	notFoundComponent: ProductDetailNotFound,
	errorComponent: ProductDetailError,
});
