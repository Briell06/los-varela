import { createFileRoute } from "@tanstack/react-router";
import { fetchAllProductsFromBackend } from "#/lib/api/products.server";
import { getSiteUrl } from "#/lib/seo";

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
}

export const Route = createFileRoute("/sitemap.xml")({
	server: {
		handlers: {
			GET: async () => {
				const siteUrl = getSiteUrl();
				const products = await fetchAllProductsFromBackend();

				const staticEntries: SitemapEntry[] = [
					{ loc: `${siteUrl}/` },
					{ loc: `${siteUrl}/productos` },
					{ loc: `${siteUrl}/categorias` },
				];

				const productEntries: SitemapEntry[] = products.map((product) => ({
					loc: `${siteUrl}/productos/${product.id}`,
					lastmod: formatLastmod(product.updated_at),
				}));

				const entries = [...staticEntries, ...productEntries];

				const xml = [
					'<?xml version="1.0" encoding="UTF-8"?>',
					'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
					...entries.map((entry) => {
						const lastmod = entry.lastmod
							? `\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`
							: "";
						return `  <url>\n    <loc>${escapeXml(entry.loc)}</loc>${lastmod}\n  </url>`;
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
