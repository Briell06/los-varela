import { Link } from "@tanstack/react-router";
import { ShoppingCart } from "lucide-react";
import { Button } from "#/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/components/ui/empty";
import { selectTotalItems, useCartStore } from "#/lib/cart-store";

export function CartPage() {
	const items = useCartStore((state) => state.items);
	const removeItem = useCartStore((state) => state.removeItem);
	const clearCart = useCartStore((state) => state.clearCart);
	const totalItems = useCartStore(selectTotalItems);

	return (
		<div className="flex flex-col gap-6">
			<header className="flex flex-col gap-1.5">
				<h1 className="font-display text-3xl font-semibold tracking-tight">
					Carrito
				</h1>
				<p className="text-sm text-muted-foreground">
					{totalItems === 0
						? "Aún no tienes productos en tu carrito."
						: `${totalItems} ${totalItems === 1 ? "artículo" : "artículos"} en tu carrito.`}
				</p>
			</header>

			{items.length === 0 ? (
				<Empty className="rounded-2xl border border-dashed border-border bg-card">
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<ShoppingCart aria-hidden="true" />
						</EmptyMedia>
						<EmptyTitle className="font-display">
							Tu carrito está vacío
						</EmptyTitle>
						<EmptyDescription>
							Cuando agregues productos, aparecerán aquí.
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						<Button asChild className="h-11">
							<Link to="/productos">Ver productos</Link>
						</Button>
					</EmptyContent>
				</Empty>
			) : (
				<>
					<ul className="flex flex-col gap-3">
						{items.map((item) => (
							<li
								key={item.productId}
								className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-4"
							>
								<div className="min-w-0">
									<p className="truncate text-sm font-semibold">{item.title}</p>
									<p className="text-xs text-muted-foreground">
										Cantidad: {item.quantity}
									</p>
								</div>
								<Button
									variant="ghost"
									size="sm"
									onClick={() => removeItem(item.productId)}
								>
									Quitar
								</Button>
							</li>
						))}
					</ul>
					<Button variant="outline" className="h-11" onClick={clearCart}>
						Vaciar carrito
					</Button>
				</>
			)}
		</div>
	);
}
