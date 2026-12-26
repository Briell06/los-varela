import { createFileRoute } from "@tanstack/react-router";
import { fetchAllCategoriesFromBackend } from "#/lib/api/categories.server";
import { fetchAllProductsFromBackend } from "#/lib/api/products.server";
import { absoluteUrl, getSiteUrl } from "#/lib/seo";

function escapeXml(value: string) {
	return value
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&apos;");
}

function formatLastmod(value: string) {
	const date = new Date(value);
	return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

function latestLastmod(values: string[]) {
	const dates = values
		.map(formatLastmod)
		.filter((value): value is string => Boolean(value))
		.sort();
	return dates.at(-1);
}

interface SitemapImage {
	loc: string;
	title?: string;
}

interface SitemapEntry {
	loc: string;
	lastmod?: string;
	images?: SitemapImage[];
}

export const Route = createFileRoute("/sitemap.xml")({
	server: {
		handlers: {
			GET: async () => {
				const siteUrl = getSiteUrl();
				const [products, categories] = await Promise.all([
					fetchAllProductsFromBackend(),
					fetchAllCategoriesFromBackend(),
				]);

				const catalogLastmod = latestLastmod(
					products.map((product) => product.updated_at),
				);
				const categoriesLastmod = latestLastmod(
					categories.map((category) => category.updated_at),
				);
				const homeLastmod = [catalogLastmod, categoriesLastmod]
					.filter((value): value is string => Boolean(value))
					.sort()
					.at(-1);

				const staticEntries: SitemapEntry[] = [
					{
						loc: `${siteUrl}/`,
						lastmod: homeLastmod,
						images: [
							{ loc: absoluteUrl("/hero-image.jpg"), title: "Los Varela" },
						],
					},
					{ loc: `${siteUrl}/productos`, lastmod: catalogLastmod },
					{
						loc: `${siteUrl}/categorias`,
						lastmod: categoriesLastmod,
						images: categories.map((category) => ({
							loc: absoluteUrl(category.image),
							title: `Categoría ${category.title}`,
						})),
					},
				];

				const productEntries: SitemapEntry[] = products.map((product) => ({
					loc: `${siteUrl}/productos/${product.slug}`,
					lastmod: formatLastmod(product.updated_at),
					images: [
						{
							loc: absoluteUrl(product.image),
							title: product.title,
						},
					],
				}));

				const entries = [...staticEntries, ...productEntries];

				const xml = [
					'<?xml version="1.0" encoding="UTF-8"?>',
					'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
					...entries.map((entry) => {
						const lastmod = entry.lastmod
							? `\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`
							: "";
						const images = entry.images?.length
							? `\n${entry.images
									.map((image) => {
										const title = image.title
											? `\n      <image:title>${escapeXml(image.title)}</image:title>`
											: "";
										return `    <image:image>\n      <image:loc>${escapeXml(absoluteUrl(image.loc))}</image:loc>${title}\n    </image:image>`;
									})
									.join("\n")}`
							: "";
						return `  <url>\n    <loc>${escapeXml(entry.loc)}</loc>${lastmod}${images}\n  </url>`;
					}),
					"</urlset>",
					"",
				].join("\n");

				return new Response(xml, {
					headers: {
						"Content-Type": "application/xml; charset=utf-8",
						"Cache-Control": "public, max-age=3600, s-maxage=3600",
					},
				});
			},
		},
	},
});
