import { Link } from "@tanstack/react-router";
import { ArrowRight, ShoppingCart } from "lucide-react";
import { CartItemCard } from "#/components/cart/cart-item-card";
import { CartSummary } from "#/components/cart/cart-summary";
import { DeliveryInfoForm } from "#/components/cart/delivery-info-form";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/components/ui/empty";
import {
	selectSubtotal,
	selectTotalItems,
	useCartStore,
} from "#/lib/cart-store";
import { selectShippingLocation, useUserStore } from "#/lib/user-store";

export function CartPage() {
	const items = useCartStore((state) => state.items);
	const removeItem = useCartStore((state) => state.removeItem);
	const setQuantity = useCartStore((state) => state.setQuantity);
	const clearCart = useCartStore((state) => state.clearCart);
	const totalItems = useCartStore(selectTotalItems);
	const subtotal = useCartStore(selectSubtotal);
	const receiverName = useUserStore((state) => state.receiverName);
	const senderPhone = useUserStore((state) => state.senderPhone);
	const receiverPhone = useUserStore((state) => state.receiverPhone);
	const addressId = useUserStore((state) => state.addressId);
	const shippingLocation = useUserStore(selectShippingLocation);

	return (
		<div className="page-enter flex flex-col gap-5">
			<header className="motion-soft flex items-end justify-between gap-3">
				<div className="flex flex-col gap-1">
					<h1 className="font-display text-3xl font-semibold tracking-tight">
						Carrito
					</h1>
					<p className="text-sm text-muted-foreground">
						{items.length === 0
							? "Aún no tienes productos en tu carrito."
							: "Revisa tu selección antes de continuar."}
					</p>
				</div>
				{totalItems > 0 ? (
					<Badge
						variant="secondary"
						className="mb-0.5 shrink-0 rounded-full px-2.5 py-1 text-xs"
					>
						{totalItems} {totalItems === 1 ? "artículo" : "artículos"}
					</Badge>
				) : null}
			</header>

			{items.length === 0 ? (
				<Empty className="motion-soft rounded-2xl border border-dashed border-border bg-card">
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<ShoppingCart aria-hidden="true" />
						</EmptyMedia>
						<EmptyTitle className="font-display">
							Tu carrito está vacío
						</EmptyTitle>
						<EmptyDescription>
							Agrega al menos un producto para poder finalizar tu compra.
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						<Button asChild className="h-12 rounded-full px-5">
							<Link to="/productos">
								Ver productos
								<ArrowRight data-icon="inline-end" aria-hidden="true" />
							</Link>
						</Button>
					</EmptyContent>
				</Empty>
			) : (
				<>
					<section
						aria-labelledby="cart-items-heading"
						className="flex flex-col gap-3"
					>
						<h2 id="cart-items-heading" className="sr-only">
							Productos en tu carrito
						</h2>
						<ul className="flex flex-col gap-3">
							{items.map((item, index) => (
								<CartItemCard
									key={item.productId}
									item={item}
									index={index}
									onRemove={removeItem}
									onQuantityChange={setQuantity}
								/>
							))}
						</ul>
					</section>

					<DeliveryInfoForm />

					<CartSummary
						items={items}
						userInfo={{
							receiverName,
							senderPhone,
							receiverPhone,
							addressId,
						}}
						totalItems={totalItems}
						subtotal={subtotal}
						shippingLocation={shippingLocation}
						onClearCart={clearCart}
					/>
				</>
			)}
		</div>
	);
}
