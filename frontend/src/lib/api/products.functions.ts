import { createServerFn } from "@tanstack/react-start";
import type { ProductListParams } from "./params";
import { idParamsSchema, productListParamsSchema } from "./params";
import {
	fetchProductFromBackend,
	fetchProductsFromBackend,
} from "./products.server";

export const getProducts = createServerFn({ method: "GET" })
	.validator((data: ProductListParams = {}) =>
		productListParamsSchema.parse(data),
	)
	.handler(({ data }) => fetchProductsFromBackend(data));

export const getProduct = createServerFn({ method: "GET" })
	.validator((data: { id: string }) => idParamsSchema.parse(data))
	.handler(({ data }) => fetchProductFromBackend(data.id));
