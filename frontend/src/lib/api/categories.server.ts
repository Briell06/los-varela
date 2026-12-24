import { apiGet } from "./client.server";
import { type Category, paginatedCategoriesSchema } from "./schemas";

export async function fetchAllCategoriesFromBackend(): Promise<Category[]> {
	const categories: Category[] = [];
	let page = 1;

	while (true) {
		const response = await apiGet("/categories/", {
			schema: paginatedCategoriesSchema,
			params: { page },
		});

		categories.push(...response.results);

		if (!response.next) {
			break;
		}

		page += 1;
	}

	return categories;
}
