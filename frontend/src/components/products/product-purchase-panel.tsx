import { Link } from "@tanstack/react-router";
import { Check, CheckCircle2, Minus, Plus, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import type { Product } from "#/lib/api/schemas";
import { useCartStore } from "#/lib/cart-store";
import { useAddToCartFeedback } from "#/lib/use-add-to-cart-feedback";
import { cn } from "#/lib/utils";

const MAX_QUANTITY = 99;

interface ProductPurchasePanelProps {
	product: Product;
}

export function ProductPurchasePanel({ product }: ProductPurchasePanelProps) {
	const [quantity, setQuantity] = useState(1);
	const addItem = useCartStore((state) => state.addItem);
	const { isAdded, feedbackKey, triggerFeedback } = useAddToCartFeedback();
	const quantityInCart = useCartStore(
		(state) =>
			state.items.find((item) => item.productId === product.id)?.quantity ?? 0,
	);

	const handleAddToCart = () => {
		addItem(
			{
				productId: product.id,
				slug: product.slug,
				title: product.title,
				price: product.price,
				image: product.image,
			},
			quantity,
		);
		triggerFeedback();
	};

	return (
		<section
			aria-label="Compra"
			className="motion-soft flex flex-col gap-4 rounded-3xl border border-border/80 bg-card p-4 shadow-sm lg:gap-5 lg:p-5"
			style={{ animationDelay: "160ms" }}
		>
			<fieldset className="flex items-center justify-between gap-3 border-0 p-0">
				<legend className="sr-only">Cantidad</legend>
				<span
					aria-hidden="true"
					className="text-sm font-semibold text-foreground"
				>
					Cantidad
				</span>
				<div className="flex items-center gap-1 rounded-full border border-border/80 bg-background p-1">
					<Button
						type="button"
						variant="ghost"
						size="icon"
						className="size-11 rounded-full text-muted-foreground hover:text-foreground"
						aria-label="Disminuir cantidad"
						disabled={quantity <= 1}
						onClick={() => setQuantity((current) => Math.max(1, current - 1))}
					>
						<Minus data-icon="inline-start" aria-hidden="true" />
					</Button>
					<span
						className="min-w-8 text-center text-base font-semibold tabular-nums"
						aria-live="polite"
						aria-atomic="true"
					>
						{quantity}
					</span>
					<Button
						type="button"
						variant="ghost"
						size="icon"
						className="size-11 rounded-full text-muted-foreground hover:text-foreground"
						aria-label="Aumentar cantidad"
						disabled={quantity >= MAX_QUANTITY}
						onClick={() =>
							setQuantity((current) => Math.min(MAX_QUANTITY, current + 1))
						}
					>
						<Plus data-icon="inline-start" aria-hidden="true" />
					</Button>
				</div>
			</fieldset>

			<Button
				type="button"
				size="lg"
				className={cn(
					"cart-add-button group relative h-12 w-full rounded-full text-base shadow-lg shadow-primary/20 active:scale-[0.98]",
					isAdded && "is-added",
				)}
				onClick={handleAddToCart}
			>
				{isAdded ? (
					<Check
						key={feedbackKey}
						data-icon="inline-start"
						aria-hidden="true"
						className="cart-add-icon"
					/>
				) : (
					<ShoppingBag data-icon="inline-start" aria-hidden="true" />
				)}
				{isAdded ? "Agregado al carrito" : "Agregar al carrito"}
				{isAdded ? (
					<span
						key={`ring-${feedbackKey}`}
						aria-hidden="true"
						className="cart-add-ring"
					/>
				) : null}
			</Button>

			{quantityInCart > 0 ? (
				<output
					aria-live="polite"
					className="motion-fade flex items-center justify-between gap-3 rounded-2xl bg-secondary/80 px-4 py-3 text-sm text-secondary-foreground"
				>
					<span className="flex items-center gap-2 font-medium">
						<CheckCircle2
							className="size-4 shrink-0 text-primary"
							aria-hidden="true"
						/>
						En tu carrito: {quantityInCart}
					</span>
					<Link
						to="/carrito"
						className="inline-flex min-h-7 items-center rounded-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
					>
						Ver carrito
					</Link>
				</output>
			) : null}
		</section>
	);
}
