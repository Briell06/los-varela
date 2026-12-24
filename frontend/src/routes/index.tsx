import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "#/components/pages/home-page";

export const Route = createFileRoute("/")({
	head: () => ({
		meta: [
			{ title: "Los Varela | Lo esencial para tu día" },
			{
				name: "description",
				content:
					"Los Varela reúne productos prácticos y duraderos para tu hogar y tu rutina. Explora productos y categorías de forma sencilla.",
			},
			{ property: "og:title", content: "Los Varela | Lo esencial para tu día" },
			{
				property: "og:description",
				content:
					"Productos prácticos y duraderos para tu hogar y tu rutina, en una tienda sencilla de recorrer.",
			},
			{ property: "og:image", content: "/hero-image.jpg" },
			{ property: "og:type", content: "website" },
			{ property: "og:locale", content: "es_MX" },
			{ name: "twitter:card", content: "summary_large_image" },
			{
				name: "twitter:title",
				content: "Los Varela | Lo esencial para tu día",
			},
			{
				name: "twitter:description",
				content:
					"Productos prácticos y duraderos para tu hogar y tu rutina, en una tienda sencilla de recorrer.",
			},
			{ name: "twitter:image", content: "/hero-image.jpg" },
		],
		links: [{ rel: "preload", as: "image", href: "/hero-image.jpg" }],
	}),
	component: HomePage,
});
