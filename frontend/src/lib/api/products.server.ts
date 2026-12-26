import { ApiError, apiGet } from "./client.server";
import { normalizeProductListParams, type ProductListParams } from "./params";
import {
	type PaginatedProducts,
	type Product,
	paginatedProductsSchema,
	productSchema,
} from "./schemas";

export async function fetchProductsFromBackend(
	params: ProductListParams = {},
): Promise<PaginatedProducts> {
	const normalizedParams = normalizeProductListParams(params);

	return apiGet("/api/v1/products/", {
		schema: paginatedProductsSchema,
		params: {
			page: normalizedParams.page,
			category: normalizedParams.category,
			min_price: normalizedParams.min_price,
			max_price: normalizedParams.max_price,
			search: normalizedParams.search,
			ordering: normalizedParams.ordering,
		},
	});
}

export async function fetchAllProductsFromBackend(): Promise<Product[]> {
	const products: Product[] = [];
	let page = 1;

	while (true) {
		const response = await fetchProductsFromBackend({ page });
		products.push(...response.results);

		if (!response.next) {
			break;
		}

		page += 1;
	}

	return products;
}

export async function fetchProductFromBackend(id: string): Promise<Product> {
	return apiGet(`/api/v1/products/${encodeURIComponent(id)}/`, {
		schema: productSchema,
	});
}

export async function fetchProductBySlugFromBackend(
	slug: string,
): Promise<Product> {
	const response = await apiGet("/api/v1/products/", {
		schema: paginatedProductsSchema,
		params: { slug },
	});
	const product = response.results[0];

	if (!product) {
		throw new ApiError("Producto no encontrado.", 404);
	}

	return product;
}
