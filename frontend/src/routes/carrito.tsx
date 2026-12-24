import { createFileRoute } from "@tanstack/react-router";
import { CartPage } from "#/components/pages/cart-page";

export const Route = createFileRoute("/carrito")({
	head: () => ({
		meta: [
			{ title: "Carrito | Los Varela" },
			{
				name: "description",
				content:
					"Revisa los productos en tu carrito de Los Varela antes de continuar con tu compra.",
			},
			{ name: "robots", content: "noindex, nofollow" },
		],
	}),
	component: CartPage,
});
