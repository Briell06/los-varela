import {
	infiniteQueryOptions,
	queryOptions,
	useInfiniteQuery,
	useSuspenseQuery,
} from "@tanstack/react-query";

import {
	normalizeProductListParams,
	type ProductInfiniteParams,
} from "./params";
import {
	getProduct,
	getProductBySlug,
	getProducts,
} from "./products.functions";
import { QUERY_CACHE_TIME } from "./query-config";

export const productKeys = {
	all: () => ["products"] as const,
	infinites: () => [...productKeys.all(), "infinite"] as const,
	infinite: (params: ProductInfiniteParams = {}) =>
		[...productKeys.infinites(), normalizeProductListParams(params)] as const,
	details: () => [...productKeys.all(), "detail"] as const,
	detail: (id: string) => [...productKeys.details(), "id", id] as const,
	detailBySlug: (slug: string) =>
		[...productKeys.details(), "slug", slug] as const,
};

export function productsInfiniteQueryOptions(
	params: ProductInfiniteParams = {},
) {
	const normalizedParams = normalizeProductListParams(params);

	return infiniteQueryOptions({
		queryKey: productKeys.infinite(normalizedParams),
		queryFn: ({ pageParam, signal }) =>
			getProducts({
				data: { ...normalizedParams, page: pageParam },
				signal,
			}),
		initialPageParam: 1,
		getNextPageParam: (lastPage, _allPages, lastPageParam) =>
			lastPage.next ? lastPageParam + 1 : undefined,
		staleTime: QUERY_CACHE_TIME,
		gcTime: QUERY_CACHE_TIME,
	});
}

export function productQueryOptions(id: string) {
	return queryOptions({
		queryKey: productKeys.detail(id),
		queryFn: ({ signal }) => getProduct({ data: { id }, signal }),
		staleTime: QUERY_CACHE_TIME,
		gcTime: QUERY_CACHE_TIME,
	});
}

export function productBySlugQueryOptions(slug: string) {
	return queryOptions({
		queryKey: productKeys.detailBySlug(slug),
		queryFn: ({ signal }) => getProductBySlug({ data: { slug }, signal }),
		staleTime: QUERY_CACHE_TIME,
		gcTime: QUERY_CACHE_TIME,
	});
}

export function useInfiniteProducts(params: ProductInfiniteParams = {}) {
	return useInfiniteQuery(productsInfiniteQueryOptions(params));
}

export function useSuspenseProduct(id: string) {
	return useSuspenseQuery(productQueryOptions(id));
}

export function useSuspenseProductBySlug(slug: string) {
	return useSuspenseQuery(productBySlugQueryOptions(slug));
}
