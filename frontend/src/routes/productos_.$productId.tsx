import { createFileRoute } from "@tanstack/react-router";
import { productQueryOptions } from "#/lib/api";

export const Route = createFileRoute("/productos_/$productId")({
	loader: async ({ context, params }) => {
		await context.queryClient.query(productQueryOptions(params.productId));
	},
});
