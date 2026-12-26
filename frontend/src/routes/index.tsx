import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "#/components/pages/home-page";
import { categoriesQueryOptions } from "#/lib/api/categories";
import { productsInfiniteQueryOptions } from "#/lib/api/products";
import {
	buildSeoMeta,
	buildWebPageJsonLd,
	DEFAULT_OG_IMAGE_ALT,
	jsonLdScript,
} from "#/lib/seo";

const title = "Los Varela | Productos para tu hogar y rutina";
const description =
	"Compra en línea productos prácticos y duraderos para tu hogar y tu rutina. Explora moda, tecnología, hogar y más en Los Varela.";

export const Route = createFileRoute("/")({
	loader: async ({ context }) => {
		await Promise.allSettled([
			context.queryClient.infiniteQuery(productsInfiniteQueryOptions()),
			context.queryClient.query(categoriesQueryOptions()),
		]);
	},
	head: () => {
		const seo = buildSeoMeta({
			title,
			description,
			path: "/",
			imageAlt: DEFAULT_OG_IMAGE_ALT,
			imageWidth: 1024,
			imageHeight: 1024,
		});

		return {
			...seo,
			links: [
				...seo.links,
				{
					rel: "preload",
					as: "image",
					href: "/hero-image.jpg",
					fetchPriority: "high",
				},
			],
			scripts: [
				jsonLdScript(
					buildWebPageJsonLd({
						name: title,
						description,
						path: "/",
						image: "/hero-image.jpg",
					}),
				),
			],
		};
	},
	component: HomePage,
});
