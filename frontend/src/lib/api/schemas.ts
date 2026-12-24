import { z } from "zod";

export const productSchema = z.object({
	id: z.uuid(),
	title: z.string(),
	fake_price: z.number().nullable(),
	price: z.number(),
	category: z.string(),
	category_id: z.uuid(),
	image: z.string(),
	is_active: z.boolean(),
	slug: z.string(),
	description: z.string(),
	created_at: z.string(),
	updated_at: z.string(),
});

export type Product = z.infer<typeof productSchema>;

export const categorySchema = z.object({
	id: z.uuid(),
	title: z.string(),
	image: z.string(),
	is_active: z.boolean(),
	created_at: z.string(),
	updated_at: z.string(),
});

export type Category = z.infer<typeof categorySchema>;

export function paginatedSchema<TSchema extends z.ZodType>(
	itemSchema: TSchema,
) {
	return z.object({
		count: z.number().int().nonnegative(),
		next: z.string().nullable(),
		previous: z.string().nullable(),
		results: z.array(itemSchema),
	});
}

export const paginatedProductsSchema = paginatedSchema(productSchema);

export type PaginatedProducts = z.infer<typeof paginatedProductsSchema>;

export const paginatedCategoriesSchema = paginatedSchema(categorySchema);

export type PaginatedCategories = z.infer<typeof paginatedCategoriesSchema>;
