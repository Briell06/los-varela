export interface DeliveryLocation {
	id: string;
	name: string;
	price: number;
}

export const DELIVERY_LOCATIONS = [
	{ id: "los-palos", name: "Los Palos", price: 0.8 },
	{ id: "nueva-paz", name: "Nueva Paz", price: 1 },
	{ id: "vegas", name: "Vegas", price: 2.5 },
	{ id: "cabezas", name: "Cabezas", price: 3 },
	{ id: "bermejas", name: "Bermejas", price: 5 },
	{ id: "alacranes", name: "Alacranes", price: 8.5 },
	{ id: "union-de-reyes", name: "Unión de Reyes", price: 10 },
	{ id: "madruga", name: "Madruga", price: 10.3 },
	{ id: "lote-seco", name: "Lote Seco", price: 7.5 },
	{ id: "la-reglita", name: "La Reglita", price: 5 },
	{ id: "2-de-mayo", name: "2 de Mayo", price: 3.99 },
	{ id: "san-nicolas", name: "San Nicolás", price: 8 },
	{ id: "la-lanza", name: "La lanza", price: 9 },
	{ id: "plan-sureste", name: "Plan Sureste", price: 4.5 },
	{ id: "chamboli", name: "Chambolì", price: 9 },
	{ id: "pipian", name: "Pipian", price: 7.5 },
	{ id: "primer-paso", name: "Primer paso", price: 4 },
	{ id: "la-esperanza", name: "La esperanza", price: 2.5 },
	{
		id: "central-la-margarita-san-nicolas",
		name: "Central la margarita San Nicolás",
		price: 8,
	},
	{
		id: "central-manuel-isla-los-palos",
		name: "Central Manuel Isla Los Palos",
		price: 0.8,
	},
] as const satisfies readonly DeliveryLocation[];

export type DeliveryLocationId = (typeof DELIVERY_LOCATIONS)[number]["id"];

export function isDeliveryLocationId(
	value: string,
): value is DeliveryLocationId {
	return DELIVERY_LOCATIONS.some((location) => location.id === value);
}

export function getDeliveryLocation(id: string): DeliveryLocation | undefined {
	return DELIVERY_LOCATIONS.find((location) => location.id === id);
}
