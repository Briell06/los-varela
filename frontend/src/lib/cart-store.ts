import { create } from "zustand";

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

export const useCartStore = create<CartState>()((set) => ({
	items: [],
	addItem: (item, quantity = 1) =>
		set((state) => {
			const existing = state.items.find(
				(cartItem) => cartItem.productId === item.productId,
			);

			if (existing) {
				return {
					items: state.items.map((cartItem) =>
						cartItem.productId === item.productId
							? { ...cartItem, quantity: cartItem.quantity + quantity }
							: cartItem,
					),
				};
			}

			return { items: [...state.items, { ...item, quantity }] };
		}),
	removeItem: (productId) =>
		set((state) => ({
			items: state.items.filter((item) => item.productId !== productId),
		})),
	setQuantity: (productId, quantity) =>
		set((state) => ({
			items:
				quantity <= 0
					? state.items.filter((item) => item.productId !== productId)
					: state.items.map((item) =>
							item.productId === productId ? { ...item, quantity } : item,
						),
		})),
	clearCart: () => set({ items: [] }),
}));

export const selectTotalItems = (state: CartState) =>
	state.items.reduce((total, item) => total + item.quantity, 0);
