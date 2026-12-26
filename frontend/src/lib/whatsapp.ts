import { parsePhoneNumberFromString } from "libphonenumber-js/max";
import type { CartItem } from "./cart-store";
import type { DeliveryLocation } from "./delivery-locations";
import { formatPrice } from "./format";
import { formatPhoneAsYouType, parsePhoneToE164 } from "./phone";
import { hasCompleteUserInfo, type UserInfo } from "./user-store";

export interface WhatsAppOrderInput {
	items: CartItem[];
	userInfo: UserInfo;
	shippingLocation: DeliveryLocation;
	subtotal: number;
	shippingCost: number;
	total: number;
}

function formatOrderPhone(value: string, country: "US" | "CU") {
	const e164 = parsePhoneToE164(value, country);

	if (!e164) {
		return value;
	}

	const national = formatPhoneAsYouType(e164, country);
	return country === "US" ? `+1 ${national}` : `+53 ${national}`;
}

/**
 * Normalizes a WhatsApp destination number from the environment into the
 * digits-only international format required by wa.me (for example `5355123456`).
 */
export function normalizeWhatsAppPhoneNumber(
	value: string | undefined | null,
): string | null {
	const trimmed = value?.trim();
	if (!trimmed) {
		return null;
	}

	let digits = trimmed.replace(/\D/g, "");
	if (digits.startsWith("00")) {
		digits = digits.slice(2);
	}

	if (!digits) {
		return null;
	}

	const parsed = parsePhoneNumberFromString(`+${digits}`);
	if (!parsed?.isValid()) {
		return null;
	}

	return parsed.number.slice(1);
}

export function getWhatsAppPhoneNumber() {
	return normalizeWhatsAppPhoneNumber(
		import.meta.env.VITE_WHATSAPP_PHONE_NUMBER,
	);
}

export function buildWhatsAppOrderMessage({
	items,
	userInfo,
	shippingLocation,
	subtotal,
	shippingCost,
	total,
}: WhatsAppOrderInput) {
	const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

	const lines = [
		"Hola, quiero hacer un pedido en Los Varela:",
		"",
		"*Productos*",
		...items.map((item) => {
			const lineTotal = item.price * item.quantity;
			return `• ${item.quantity} × ${item.title} — ${formatPrice(item.price)} c/u = ${formatPrice(lineTotal)}`;
		}),
		"",
		"*Resumen del pedido*",
		`Artículos (${totalItems}): ${formatPrice(subtotal)}`,
		`Envío a ${shippingLocation.name}: ${formatPrice(shippingCost)}`,
		`*Total: ${formatPrice(total)}*`,
		"",
		"*Datos de entrega*",
		`Nombre de quien recibe: ${userInfo.receiverName.trim() || "No indicado"}`,
		`Teléfono del remitente (EE. UU.): ${formatOrderPhone(userInfo.senderPhone, "US")}`,
		`Teléfono de quien recibe (Cuba): ${formatOrderPhone(userInfo.receiverPhone, "CU")}`,
		`Lugar de entrega: ${shippingLocation.name}`,
		`Dirección exacta: ${userInfo.address.trim() || "No indicada"}`,
	];

	return lines.join("\n");
}

export function buildWhatsAppOrderUrl(
	input: WhatsAppOrderInput,
	phoneNumber = getWhatsAppPhoneNumber(),
) {
	const normalizedPhone = normalizeWhatsAppPhoneNumber(phoneNumber);
	const hasValidItems =
		input.items.length > 0 &&
		input.items.every((item) => item.quantity > 0 && item.price >= 0);

	if (
		!normalizedPhone ||
		!hasValidItems ||
		!input.shippingLocation ||
		!hasCompleteUserInfo(input.userInfo) ||
		input.userInfo.addressId !== input.shippingLocation.id
	) {
		return null;
	}

	const message = buildWhatsAppOrderMessage(input);
	return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
}
