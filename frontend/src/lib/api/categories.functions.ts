import { createServerFn } from "@tanstack/react-start";

import { fetchAllCategoriesFromBackend } from "./categories.server";

export const getAllCategories = createServerFn({ method: "GET" }).handler(() =>
	fetchAllCategoriesFromBackend(),
);
