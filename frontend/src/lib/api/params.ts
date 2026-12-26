import { z } from "zod";

export const productOrderingValues = [
	"price",
	"-price",
	"title",
	"-title",
	"created_at",
	"-created_at",
	"updated_at",
	"-updated_at",
] as const;

export const productOrderingSchema = z.enum(productOrderingValues);

export type ProductOrdering = z.infer<typeof productOrderingSchema>;

export const productListParamsSchema = z.object({
	page: z.number().int().positive().optional(),
	category: z.uuid().optional(),
	min_price: z.number().optional(),
	max_price: z.number().optional(),
	search: z.string().trim().min(1).optional(),
	ordering: z
		.union([productOrderingSchema, z.array(productOrderingSchema).min(1)])
		.optional(),
});

export type ProductListParams = z.infer<typeof productListParamsSchema>;

export type ProductInfiniteParams = Omit<ProductListParams, "page">;

export const productSearchSchema = z.object({
	category: z.uuid().optional().catch(undefined),
	search: z.string().trim().min(1).optional().catch(undefined),
	min_price: z.number().nonnegative().optional().catch(undefined),
	max_price: z.number().nonnegative().optional().catch(undefined),
	ordering: productOrderingSchema.optional().catch(undefined),
});

export type ProductSearchParams = z.infer<typeof productSearchSchema>;

export const idParamsSchema = z.object({
	id: z.uuid(),
});

export type IdParams = z.infer<typeof idParamsSchema>;

export const slugParamsSchema = z.object({
	slug: z
		.string()
		.trim()
		.min(1)
		.max(160)
		.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug inválido."),
});

export type SlugParams = z.infer<typeof slugParamsSchema>;

export function normalizeProductListParams(
	params: ProductListParams = {},
): ProductListParams {
	const normalized: ProductListParams = {};

	if (params.page !== undefined) {
		normalized.page = params.page;
	}
	if (params.category) {
		normalized.category = params.category;
	}
	if (params.min_price !== undefined) {
		normalized.min_price = params.min_price;
	}
	if (params.max_price !== undefined) {
		normalized.max_price = params.max_price;
	}

	const search = params.search?.trim();
	if (search) {
		normalized.search = search;
	}

	if (params.ordering) {
		if (Array.isArray(params.ordering)) {
			if (params.ordering.length > 0) {
				normalized.ordering = [...params.ordering];
			}
		} else {
			normalized.ordering = params.ordering;
		}
	}

	return normalized;
}
