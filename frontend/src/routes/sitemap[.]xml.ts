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

interface SitemapEntry {
	loc: string;
	lastmod?: string;
	images?: string[];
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

				const staticEntries: SitemapEntry[] = [
					{
						loc: `${siteUrl}/`,
						images: [absoluteUrl("/hero-image.jpg")],
					},
					{ loc: `${siteUrl}/productos` },
					{
						loc: `${siteUrl}/categorias`,
						images: categories.map((category) => category.image),
					},
				];

				const productEntries: SitemapEntry[] = products.map((product) => ({
					loc: `${siteUrl}/productos/${product.id}`,
					lastmod: formatLastmod(product.updated_at),
					images: [product.image],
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
									.map(
										(image) =>
											`    <image:image>\n      <image:loc>${escapeXml(absoluteUrl(image))}</image:loc>\n    </image:image>`,
									)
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
