import type { QueryClient } from "@tanstack/react-query";
import { createRootRouteWithContext } from "@tanstack/react-router";
import { ErrorPage } from "#/components/pages/error-page";
import { NotFoundPage } from "#/components/pages/not-found-page";
import { RootDocument } from "#/components/root-document";
import {
	buildSiteJsonLd,
	getApiOrigin,
	jsonLdScript,
	SITE_DESCRIPTION,
} from "#/lib/seo";
import appCss from "../styles.css?url";

interface MyRouterContext {
	queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
	headers: () => ({
		"X-Content-Type-Options": "nosniff",
		"Referrer-Policy": "strict-origin-when-cross-origin",
		"X-Frame-Options": "DENY",
		"Permissions-Policy": "camera=(), microphone=(), geolocation=()",
	}),
	head: ({ matches }) => {
		// Every valid page adds at least one child match under the root layout.
		const isUnmatchedNotFound = matches.length === 1;
		const apiOrigin = getApiOrigin();

		return {
			meta: [
				{
					charSet: "utf-8",
				},
				{
					name: "viewport",
					content: "width=device-width, initial-scale=1, viewport-fit=cover",
				},
				{
					name: "theme-color",
					content: "#125441",
				},
				{
					name: "description",
					content: isUnmatchedNotFound
						? "No encontramos la página que buscas. Explora el catálogo de Los Varela para encontrar lo que necesitas."
						: SITE_DESCRIPTION,
				},
				{
					title: isUnmatchedNotFound
						? "Página no encontrada | Los Varela"
						: "Los Varela",
				},
				...(isUnmatchedNotFound
					? [{ name: "robots", content: "noindex, follow" }]
					: []),
			],
			links: [
				{
					rel: "preconnect",
					href: "https://fonts.googleapis.com",
				},
				{
					rel: "preconnect",
					href: "https://fonts.gstatic.com",
					crossOrigin: "anonymous",
				},
				...(apiOrigin ? [{ rel: "preconnect", href: apiOrigin }] : []),
				{
					rel: "stylesheet",
					href: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Manrope:wght@400;500;600;700;800&display=swap",
				},
				{
					rel: "icon",
					type: "image/x-icon",
					sizes: "any",
					href: "/favicon.ico",
				},
				{
					rel: "apple-touch-icon",
					sizes: "180x180",
					href: "/apple-touch-icon.png",
				},
				{
					rel: "stylesheet",
					href: appCss,
				},
			],
			scripts: [jsonLdScript(buildSiteJsonLd())],
		};
	},
	shellComponent: RootDocument,
	notFoundComponent: NotFoundPage,
	errorComponent: ErrorPage,
});
