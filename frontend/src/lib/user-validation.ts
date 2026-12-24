import { z } from "zod";
import { getDeliveryLocation } from "./delivery-locations";
import { isValidPhoneNumberForCountry } from "./phone";

const receiverNameSchema = z
	.string()
	.trim()
	.min(1, "Ingresa el nombre de quien recibe los productos.")
	.max(120, "El nombre no puede superar 120 caracteres.");

export const receiverNameValidator = (value: string) =>
	firstError(receiverNameSchema.safeParse(value));

export const senderPhoneValidator = (value: string) => {
	if (value.trim() === "") {
		return "Ingresa el teléfono del remitente.";
	}

	return isValidPhoneNumberForCountry(value, "US")
		? undefined
		: "Ingresa un número válido de EE. UU. (10 dígitos).";
};

export const receiverPhoneValidator = (value: string) => {
	if (value.trim() === "") {
		return "Ingresa el teléfono de quien recibe.";
	}

	return isValidPhoneNumberForCountry(value, "CU")
		? undefined
		: "Ingresa un número válido de Cuba (8 dígitos).";
};

export const deliveryAddressValidator = (value: string) =>
	getDeliveryLocation(value)
		? undefined
		: "Selecciona una dirección de entrega.";

function firstError(result: z.ZodSafeParseResult<unknown>) {
	if (result.success) {
		return undefined;
	}

	return result.error.issues[0]?.message ?? "Revisa este campo.";
}
