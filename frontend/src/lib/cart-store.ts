import type {} from "@redux-devtools/extension";
import { create } from "zustand";
import { createJSONStorage, devtools, persist } from "zustand/middleware";

export interface CartItem {
	productId: string;
	slug: string;
	title: string;
	price: number;
	image?: string | null;
	quantity: number;
}

interface CartState {
	items: CartItem[];
	addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
	removeItem: (productId: string) => void;
	setQuantity: (productId: string, quantity: number) => void;
	clearCart: () => void;
}

type PersistedCartState = Pick<CartState, "items">;

const CART_STORAGE_KEY = "los-varela-cart";
const CART_STORAGE_VERSION = 1;

function isCartItem(value: unknown): value is CartItem {
	if (typeof value !== "object" || value === null) {
		return false;
	}

	const item = value as Record<string, unknown>;
	return (
		typeof item.productId === "string" &&
		typeof item.slug === "string" &&
		typeof item.title === "string" &&
		typeof item.price === "number" &&
		Number.isFinite(item.price) &&
		(item.image === undefined ||
			item.image === null ||
			typeof item.image === "string") &&
		typeof item.quantity === "number" &&
		Number.isFinite(item.quantity) &&
		item.quantity > 0
	);
}

export const useCartStore = create<CartState>()(
	devtools(
		persist(
			(set) => ({
				items: [],
				addItem: (item, quantity = 1) =>
					set(
						(state) => {
							const existing = state.items.find(
								(cartItem) => cartItem.productId === item.productId,
							);

							if (existing) {
								return {
									items: state.items.map((cartItem) =>
										cartItem.productId === item.productId
											? {
													...cartItem,
													quantity: cartItem.quantity + quantity,
												}
											: cartItem,
									),
								};
							}

							return { items: [...state.items, { ...item, quantity }] };
						},
						undefined,
						"addItem",
					),
				removeItem: (productId) =>
					set(
						(state) => ({
							items: state.items.filter((item) => item.productId !== productId),
						}),
						undefined,
						"removeItem",
					),
				setQuantity: (productId, quantity) =>
					set(
						(state) => ({
							items:
								quantity <= 0
									? state.items.filter((item) => item.productId !== productId)
									: state.items.map((item) =>
											item.productId === productId
												? { ...item, quantity }
												: item,
										),
						}),
						undefined,
						"setQuantity",
					),
				clearCart: () => set({ items: [] }, undefined, "clearCart"),
			}),
			{
				name: CART_STORAGE_KEY,
				version: CART_STORAGE_VERSION,
				storage: createJSONStorage(() => localStorage),
				partialize: (state): PersistedCartState => ({ items: state.items }),
				migrate: (persistedState) => {
					const state = persistedState as
						| Partial<PersistedCartState>
						| undefined;
					return { items: Array.isArray(state?.items) ? state.items : [] };
				},
				merge: (persistedState, currentState) => {
					const state = persistedState as
						| Partial<PersistedCartState>
						| undefined;
					return {
						...currentState,
						items: Array.isArray(state?.items)
							? state.items.filter(isCartItem).map((item) => ({
									...item,
									quantity: Math.floor(item.quantity),
								}))
							: [],
					};
				},
			},
		),
		{
			name: "Los Varela",
			store: "cart",
			enabled: import.meta.env.DEV,
		},
	),
);

export const selectTotalItems = (state: CartState) =>
	state.items.reduce((total, item) => total + item.quantity, 0);

export const selectSubtotal = (state: CartState) =>
	state.items.reduce((total, item) => total + item.price * item.quantity, 0);
