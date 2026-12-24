import type { QueryClient } from "@tanstack/react-query";
import { createRootRouteWithContext } from "@tanstack/react-router";
import { RootDocument } from "#/components/root-document";
import { buildSiteJsonLd, jsonLdScript } from "#/lib/seo";
import appCss from "../styles.css?url";

interface MyRouterContext {
	queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
	head: () => ({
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
				content:
					"Los Varela: productos prácticos y duraderos para tu hogar y tu rutina.",
			},
			{
				title: "Los Varela",
			},
		],
		links: [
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
	}),
	shellComponent: RootDocument,
});
