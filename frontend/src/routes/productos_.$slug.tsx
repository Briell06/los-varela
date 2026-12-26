import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import {
	ProductDetailError,
	ProductDetailNotFound,
	ProductDetailPage,
	ProductDetailSkeleton,
} from "#/components/pages/product-detail-page";
import { idParamsSchema, slugParamsSchema } from "#/lib/api/params";
import {
	productBySlugQueryOptions,
	productQueryOptions,
	productsInfiniteQueryOptions,
} from "#/lib/api/products";
import type { Product } from "#/lib/api/schemas";
import {
	buildPageTitle,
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

export const Route = createFileRoute("/productos_/$slug")({
	loader: async ({ context, params }) => {
		const rawParam = params.slug.trim();
		const isId = idParamsSchema.safeParse({ id: rawParam }).success;

		if (!isId) {
			const parsedSlug = slugParamsSchema.safeParse({ slug: rawParam });
			if (!parsedSlug.success) {
				throw notFound();
			}
		}

		let product: Product;
		try {
			product = isId
				? await context.queryClient.query(productQueryOptions(rawParam))
				: await context.queryClient.query(productBySlugQueryOptions(rawParam));
		} catch (error) {
			if (isNotFoundError(error)) {
				throw notFound();
			}

			throw error;
		}

		if (isId) {
			throw redirect({
				to: "/productos/$slug",
				params: { slug: product.slug },
				statusCode: 301,
			});
		}

		await context.queryClient
			.infiniteQuery(
				productsInfiniteQueryOptions({
					search: product.category,
				}),
			)
			.catch(() => undefined);

		return { product };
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

		const path = `/productos/${product.slug}`;
		const seo = buildSeoMeta({
			title: buildPageTitle(product.title),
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
