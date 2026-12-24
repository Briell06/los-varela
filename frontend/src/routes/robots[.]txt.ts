import { createFileRoute } from "@tanstack/react-router";
import { getSiteUrl } from "#/lib/seo";

export const Route = createFileRoute("/robots.txt")({
	server: {
		handlers: {
			GET: async () => {
				const body = [
					"User-agent: *",
					"Allow: /",
					"Disallow: /admin",
					"Disallow: /carrito",
					"",
					`Sitemap: ${getSiteUrl()}/sitemap.xml`,
					"",
				].join("\n");

				return new Response(body, {
					headers: {
						"Content-Type": "text/plain; charset=utf-8",
						"Cache-Control": "public, max-age=3600",
					},
				});
			},
		},
	},
});
