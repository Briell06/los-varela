import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import {
	assertAdminToken,
	createCategoryFromBackend,
	createProductFromBackend,
	deleteCategoryFromBackend,
	deleteProductFromBackend,
	fetchAdminCatalogFromBackend,
	isAdminConfigured,
	updateCategoryFromBackend,
	updateProductFromBackend,
	verifyAdminPassword,
} from "./admin.server";

const tokenSchema = z.string().min(1);
const idSchema = z.uuid();

function parseFormData(data: FormData): FormData {
	if (!(data instanceof FormData)) {
		throw new Error("Se esperaba FormData.");
	}
	return data;
}

function readAdminFormMeta(data: FormData): {
	token: string;
	id: string | null;
} {
	const token = data.get("token");
	const id = data.get("id");

	if (typeof token !== "string" || !token) {
		throw new Error("Falta el token de administrador.");
	}
	if (id !== null && typeof id !== "string") {
		throw new Error("El identificador no es válido.");
	}

	return { token, id };
}

export const adminLogin = createServerFn({ method: "POST" })
	.validator((data: { password: string }) =>
		z.object({ password: z.string().min(1) }).parse(data),
	)
	.handler(({ data }) => {
		if (!isAdminConfigured()) {
			return {
				ok: false as const,
				message:
					"El acceso de administrador no está configurado en el servidor.",
			};
		}

		const token = verifyAdminPassword(data.password);
		if (!token) {
			return {
				ok: false as const,
				message: "La contraseña no es correcta.",
			};
		}

		return { ok: true as const, token };
	});

export const getAdminCatalog = createServerFn({ method: "POST" })
	.validator((data: { token: string }) =>
		z.object({ token: tokenSchema }).parse(data),
	)
	.handler(async ({ data }) => {
		assertAdminToken(data.token);
		return fetchAdminCatalogFromBackend();
	});

export const createProduct = createServerFn({ method: "POST" })
	.validator(parseFormData)
	.handler(async ({ data }) => {
		const { token } = readAdminFormMeta(data);
		assertAdminToken(token);
		data.delete("token");
		return createProductFromBackend(data);
	});

export const updateProduct = createServerFn({ method: "POST" })
	.validator(parseFormData)
	.handler(async ({ data }) => {
		const { token, id } = readAdminFormMeta(data);
		if (!id) {
			throw new Error("Falta el identificador del producto.");
		}
		const parsedId = idSchema.parse(id);
		assertAdminToken(token);
		data.delete("token");
		data.delete("id");
		return updateProductFromBackend(parsedId, data);
	});

export const deleteProduct = createServerFn({ method: "POST" })
	.validator((data: { token: string; id: string }) =>
		z.object({ token: tokenSchema, id: idSchema }).parse(data),
	)
	.handler(async ({ data }) => {
		assertAdminToken(data.token);
		await deleteProductFromBackend(data.id);
		return { ok: true as const };
	});

export const createCategory = createServerFn({ method: "POST" })
	.validator(parseFormData)
	.handler(async ({ data }) => {
		const { token } = readAdminFormMeta(data);
		assertAdminToken(token);
		data.delete("token");
		return createCategoryFromBackend(data);
	});

export const updateCategory = createServerFn({ method: "POST" })
	.validator(parseFormData)
	.handler(async ({ data }) => {
		const { token, id } = readAdminFormMeta(data);
		if (!id) {
			throw new Error("Falta el identificador de la categoría.");
		}
		const parsedId = idSchema.parse(id);
		assertAdminToken(token);
		data.delete("token");
		data.delete("id");
		return updateCategoryFromBackend(parsedId, data);
	});

export const deleteCategory = createServerFn({ method: "POST" })
	.validator((data: { token: string; id: string }) =>
		z.object({ token: tokenSchema, id: idSchema }).parse(data),
	)
	.handler(async ({ data }) => {
		assertAdminToken(data.token);
		await deleteCategoryFromBackend(data.id);
		return { ok: true as const };
	});
