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

export const productFakePriceValidator = (
	value: string,
	priceValue?: string,
) => {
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
	const fakePrice = Number(parsed.data);
	const price = priceValue?.trim() ? Number(priceValue.trim()) : null;
	if (
		!Number.isFinite(fakePrice) ||
		fakePrice <= 0 ||
		(price !== null && Number.isFinite(price) && fakePrice <= price)
	) {
		return "El precio anterior debe ser mayor que el precio actual.";
	}
	return undefined;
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

const IMAGE_TYPES = new Set([
	"image/jpeg",
	"image/png",
	"image/webp",
	"image/gif",
	"image/avif",
]);

export const imageFileValidator = (
	value: File | null,
	{ required }: { required: boolean },
) => {
	if (!value) {
		return required ? "Selecciona una imagen." : undefined;
	}
	if (!IMAGE_TYPES.has(value.type)) {
		return "Selecciona una imagen JPG, PNG, WebP, GIF o AVIF.";
	}
	if (value.size > 4 * 1024 * 1024) {
		return "La imagen no puede superar 4 MB.";
	}
	return undefined;
};

function firstError(result: z.ZodSafeParseResult<unknown>) {
	if (result.success) {
		return undefined;
	}
	return result.error.issues[0]?.message ?? "Revisa este campo.";
}
