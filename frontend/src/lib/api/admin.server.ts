import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { env } from "node:process";

import { ApiError, apiDelete, apiGet, apiSend } from "./client.server";
import {
	type Category,
	categorySchema,
	type Product,
	paginatedCategoriesSchema,
	paginatedProductsSchema,
	productSchema,
} from "./schemas";

const ADMIN_SESSION_MESSAGE = "los-varela-admin-session";

function getAdminPassword(): string | null {
	const password = env.ADMIN_PASSWORD?.trim();
	return password ? password : null;
}

function getBackendApiKey(): string | null {
	const apiKey = env.BACKEND_API_KEY?.trim();
	return apiKey ? apiKey : null;
}

export function isAdminConfigured(): boolean {
	return getAdminPassword() !== null && getBackendApiKey() !== null;
}

function backendRequestHeaders(): Record<string, string> {
	const apiKey = getBackendApiKey();
	if (!apiKey) {
		throw new ApiError(
			"El acceso de administrador no está configurado en el servidor.",
			503,
		);
	}
	return { "X-API-Key": apiKey };
}

function hashValue(value: string) {
	return createHash("sha256").update(value).digest();
}

function safeEqual(left: string, right: string): boolean {
	return timingSafeEqual(hashValue(left), hashValue(right));
}

function createAdminToken(password: string): string {
	return createHmac("sha256", password)
		.update(ADMIN_SESSION_MESSAGE)
		.digest("hex");
}

export function verifyAdminPassword(password: string): string | null {
	const expected = getAdminPassword();
	if (!expected || !safeEqual(password, expected)) {
		return null;
	}
	return createAdminToken(expected);
}

export function assertAdminToken(token: string): void {
	const password = getAdminPassword();
	if (!password) {
		throw new ApiError(
			"El acceso de administrador no está configurado en el servidor.",
			503,
		);
	}

	const expectedToken = createAdminToken(password);
	if (!token || !safeEqual(token, expectedToken)) {
		throw new ApiError(
			"La sesión de administrador no es válida. Inicia sesión de nuevo.",
			401,
		);
	}
}

async function fetchAllAdminProducts(): Promise<Product[]> {
	const headers = backendRequestHeaders();
	const products: Product[] = [];
	let page = 1;

	while (true) {
		const response = await apiGet("/api/v1/products/", {
			schema: paginatedProductsSchema,
			params: {
				page,
				include_inactive: true,
			},
			headers,
		});

		products.push(...response.results);

		if (!response.next) {
			break;
		}

		page += 1;
	}

	return products;
}

async function fetchAllAdminCategories(): Promise<Category[]> {
	const headers = backendRequestHeaders();
	const categories: Category[] = [];
	let page = 1;

	while (true) {
		const response = await apiGet("/api/v1/categories/", {
			schema: paginatedCategoriesSchema,
			params: {
				page,
				include_inactive: true,
			},
			headers,
		});

		categories.push(...response.results);

		if (!response.next) {
			break;
		}

		page += 1;
	}

	return categories;
}

export async function fetchAdminCatalogFromBackend(): Promise<{
	products: Product[];
	categories: Category[];
}> {
	const [products, categories] = await Promise.all([
		fetchAllAdminProducts(),
		fetchAllAdminCategories(),
	]);

	return { products, categories };
}

export function createProductFromBackend(formData: FormData): Promise<Product> {
	return apiSend("/api/v1/products/", {
		method: "POST",
		schema: productSchema,
		body: formData,
		headers: backendRequestHeaders(),
	});
}

export function updateProductFromBackend(
	id: string,
	formData: FormData,
): Promise<Product> {
	return apiSend(`/api/v1/products/${encodeURIComponent(id)}/`, {
		method: "PATCH",
		schema: productSchema,
		body: formData,
		params: { include_inactive: true },
		headers: backendRequestHeaders(),
	});
}

export async function deleteProductFromBackend(id: string): Promise<void> {
	await apiDelete(`/api/v1/products/${encodeURIComponent(id)}/`, {
		params: { include_inactive: true },
		headers: backendRequestHeaders(),
	});
}

export function createCategoryFromBackend(
	formData: FormData,
): Promise<Category> {
	return apiSend("/api/v1/categories/", {
		method: "POST",
		schema: categorySchema,
		body: formData,
		headers: backendRequestHeaders(),
	});
}

export function updateCategoryFromBackend(
	id: string,
	formData: FormData,
): Promise<Category> {
	return apiSend(`/api/v1/categories/${encodeURIComponent(id)}/`, {
		method: "PATCH",
		schema: categorySchema,
		body: formData,
		params: { include_inactive: true },
		headers: backendRequestHeaders(),
	});
}

export async function deleteCategoryFromBackend(id: string): Promise<void> {
	await apiDelete(`/api/v1/categories/${encodeURIComponent(id)}/`, {
		params: { include_inactive: true },
		headers: backendRequestHeaders(),
	});
}
