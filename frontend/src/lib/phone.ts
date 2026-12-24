import { AsYouType, parsePhoneNumberFromString } from "libphonenumber-js/max";

export type PhoneCountry = "US" | "CU";

function getNationalDigits(value: string, country: PhoneCountry) {
	let digits = value.replace(/\D/g, "");

	if (country === "US") {
		if (digits.length === 11 && digits.startsWith("1")) {
			digits = digits.slice(1);
		}
		return digits.slice(0, 10);
	}

	if (digits.startsWith("0053")) {
		digits = digits.slice(4);
	} else if (digits.length > 8 && digits.startsWith("53")) {
		digits = digits.slice(2);
	}

	return digits.slice(0, 8);
}

function formatUsPhone(digits: string) {
	if (digits.length === 0) {
		return "";
	}
	if (digits.length <= 2) {
		return digits;
	}

	const areaCode = digits.slice(0, 3);
	const rest = digits.slice(3);

	if (rest.length === 0) {
		return `(${areaCode}`;
	}
	if (rest.length <= 3) {
		return `(${areaCode}) ${rest}`;
	}

	return `(${areaCode}) ${rest.slice(0, 3)}-${rest.slice(3)}`;
}

/**
 * Formats a national phone number for display while the user types.
 * US numbers use the national `(305) 555-1234` pattern; the closing parenthesis
 * is only added after the fourth digit so Backspace can always delete an
 * incomplete area code. Cuban numbers are grouped using the international
 * `+53` pattern without repeating the prefix.
 */
export function formatPhoneAsYouType(value: string, country: PhoneCountry) {
	const digits = getNationalDigits(value, country);

	if (country === "US") {
		return formatUsPhone(digits);
	}

	const formatted = new AsYouType().input(`+53${digits}`);
	return formatted.startsWith("+53")
		? formatted.slice(3).trimStart()
		: formatted;
}

/**
 * Validates a national phone number for the given country and returns it in
 * E.164 format (for example `+13055551234` or `+5355123456`).
 */
export function parsePhoneToE164(value: string, country: PhoneCountry) {
	const trimmed = value.trim();
	const normalized = trimmed.startsWith("00")
		? `+${trimmed.slice(2)}`
		: trimmed;
	const parsed = parsePhoneNumberFromString(normalized, country);

	if (!parsed || parsed.country !== country || !parsed.isValid()) {
		return undefined;
	}

	return parsed.number;
}

export function isValidPhoneNumberForCountry(
	value: string,
	country: PhoneCountry,
) {
	return parsePhoneToE164(value, country) !== undefined;
}
