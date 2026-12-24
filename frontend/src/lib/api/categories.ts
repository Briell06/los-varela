import { queryOptions, useQuery } from "@tanstack/react-query";

import { getAllCategories } from "./categories.functions";
import { QUERY_CACHE_TIME } from "./query-config";

export const categoryKeys = {
	all: () => ["categories"] as const,
	list: () => [...categoryKeys.all(), "list"] as const,
};

export function categoriesQueryOptions() {
	return queryOptions({
		queryKey: categoryKeys.list(),
		queryFn: ({ signal }) => getAllCategories({ signal }),
		staleTime: QUERY_CACHE_TIME,
		gcTime: QUERY_CACHE_TIME,
	});
}

export function useCategories() {
	return useQuery(categoriesQueryOptions());
}
