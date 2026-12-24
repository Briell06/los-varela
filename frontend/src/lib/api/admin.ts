import {
	queryOptions,
	useMutation,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";

import {
	createCategory,
	createProduct,
	deleteCategory,
	deleteProduct,
	getAdminCatalog,
	updateCategory,
	updateProduct,
} from "./admin.functions";
import { categoryKeys } from "./categories";
import { productKeys } from "./products";
import { QUERY_CACHE_TIME } from "./query-config";

export const adminKeys = {
	all: () => ["admin"] as const,
	catalog: () => [...adminKeys.all(), "catalog"] as const,
};

export function adminCatalogQueryOptions(token: string) {
	return queryOptions({
		queryKey: adminKeys.catalog(),
		queryFn: ({ signal }) => getAdminCatalog({ data: { token }, signal }),
		staleTime: QUERY_CACHE_TIME,
		gcTime: QUERY_CACHE_TIME,
	});
}

export function useAdminCatalog(token: string) {
	return useQuery({
		...adminCatalogQueryOptions(token),
		enabled: Boolean(token),
	});
}

function useInvalidateAdminData() {
	const queryClient = useQueryClient();

	return () =>
		Promise.all([
			queryClient.invalidateQueries({ queryKey: adminKeys.all() }),
			queryClient.invalidateQueries({ queryKey: productKeys.all() }),
			queryClient.invalidateQueries({ queryKey: categoryKeys.all() }),
		]);
}

export function useAdminCreateProduct(token: string) {
	const createProductFn = useServerFn(createProduct);
	const invalidate = useInvalidateAdminData();

	return useMutation({
		mutationFn: (formData: FormData) => {
			formData.set("token", token);
			return createProductFn({ data: formData });
		},
		onSuccess: async () => {
			await invalidate();
		},
	});
}

export function useAdminUpdateProduct(token: string) {
	const updateProductFn = useServerFn(updateProduct);
	const invalidate = useInvalidateAdminData();

	return useMutation({
		mutationFn: ({ id, formData }: { id: string; formData: FormData }) => {
			formData.set("token", token);
			formData.set("id", id);
			return updateProductFn({ data: formData });
		},
		onSuccess: async () => {
			await invalidate();
		},
	});
}

export function useAdminDeleteProduct(token: string) {
	const deleteProductFn = useServerFn(deleteProduct);
	const invalidate = useInvalidateAdminData();

	return useMutation({
		mutationFn: (id: string) => deleteProductFn({ data: { token, id } }),
		onSuccess: async () => {
			await invalidate();
		},
	});
}

export function useAdminCreateCategory(token: string) {
	const createCategoryFn = useServerFn(createCategory);
	const invalidate = useInvalidateAdminData();

	return useMutation({
		mutationFn: (formData: FormData) => {
			formData.set("token", token);
			return createCategoryFn({ data: formData });
		},
		onSuccess: async () => {
			await invalidate();
		},
	});
}

export function useAdminUpdateCategory(token: string) {
	const updateCategoryFn = useServerFn(updateCategory);
	const invalidate = useInvalidateAdminData();

	return useMutation({
		mutationFn: ({ id, formData }: { id: string; formData: FormData }) => {
			formData.set("token", token);
			formData.set("id", id);
			return updateCategoryFn({ data: formData });
		},
		onSuccess: async () => {
			await invalidate();
		},
	});
}

export function useAdminDeleteCategory(token: string) {
	const deleteCategoryFn = useServerFn(deleteCategory);
	const invalidate = useInvalidateAdminData();

	return useMutation({
		mutationFn: (id: string) => deleteCategoryFn({ data: { token, id } }),
		onSuccess: async () => {
			await invalidate();
		},
	});
}
