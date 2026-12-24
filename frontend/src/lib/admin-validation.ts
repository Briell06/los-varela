import { z } from "zod";

const PRICE_PATTERN = /^\d+(?:\.\d{1,2})?$/;

export const productTitleValidator = (value: string) =>
	firstError(
		z
			.string()
			.trim()
			.min(1, "El nombre es obligatorio.")
			.max(100, "El nombre no puede superar 100 caracteres.")
			.safeParse(value),
	);

export const productCategoryValidator = (value: string) =>
	firstError(z.uuid("Selecciona una categoría.").safeParse(value));

export const productPriceValidator = (value: string) => {
	const parsed = z
		.string()
		.trim()
		.regex(PRICE_PATTERN, "Ingresa un precio válido (ej. 199.00).")
		.safeParse(value);
	if (!parsed.success) {
		return firstError(parsed);
	}
	return Number(parsed.data) > 0 ? undefined : "El precio debe ser mayor a 0.";
};

export const productFakePriceValidator = (value: string) => {
	const normalized = value.trim();
	if (normalized === "") {
		return undefined;
	}
	const parsed = z
		.string()
		.regex(PRICE_PATTERN, "Ingresa un precio válido o déjalo vacío.")
		.safeParse(normalized);
	if (!parsed.success) {
		return firstError(parsed);
	}
	return Number(parsed.data) >= 0
		? undefined
		: "El precio falso no puede ser negativo.";
};

export const productDescriptionValidator = (value: string) =>
	firstError(
		z
			.string()
			.trim()
			.min(1, "La descripción es obligatoria.")
			.max(2000, "La descripción no puede superar 2000 caracteres.")
			.safeParse(value),
	);

export const categoryTitleValidator = (value: string) =>
	firstError(
		z
			.string()
			.trim()
			.min(1, "El nombre es obligatorio.")
			.max(100, "El nombre no puede superar 100 caracteres.")
			.safeParse(value),
	);

export const imageFileValidator = (
	value: File | null,
	{ required }: { required: boolean },
) => {
	if (!value) {
		return required ? "Selecciona una imagen." : undefined;
	}
	if (!value.type.startsWith("image/")) {
		return "Selecciona un archivo de imagen válido (JPG, PNG o WebP).";
	}
	if (value.size > 5 * 1024 * 1024) {
		return "La imagen no puede superar 5 MB.";
	}
	return undefined;
};

function firstError(result: z.ZodSafeParseResult<unknown>) {
	if (result.success) {
		return undefined;
	}
	return result.error.issues[0]?.message ?? "Revisa este campo.";
}
