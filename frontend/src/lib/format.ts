const priceFormatter = new Intl.NumberFormat("es-MX", {
	style: "currency",
	currency: "MXN",
	maximumFractionDigits: 2,
});

export function formatPrice(value: number) {
	return priceFormatter.format(value);
}
