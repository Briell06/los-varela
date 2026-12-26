import { Link } from "@tanstack/react-router";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Button } from "#/components/ui/button";
import type { CartItem } from "#/lib/cart-store";
import { formatPrice } from "#/lib/format";

const MAX_QUANTITY = 99;

interface CartItemCardProps {
	item: CartItem;
	index: number;
	onRemove: (productId: string) => void;
	onQuantityChange: (productId: string, quantity: number) => void;
}

export function CartItemCard({
	item,
	index,
	onRemove,
	onQuantityChange,
}: CartItemCardProps) {
	const lineTotal = item.price * item.quantity;
	const canDecrease = item.quantity > 1;
	const canIncrease = item.quantity < MAX_QUANTITY;
	const productLinkProps = {
		to: "/productos/$productId" as const,
		params: { productId: item.productId },
		preload: "intent" as const,
	};

	return (
		<li
			className="motion-card rounded-2xl border border-border/80 bg-card p-3 shadow-sm transition-shadow duration-300 hover:shadow-md lg:p-4"
			style={{ animationDelay: `${Math.min(index, 6) * 45}ms` }}
		>
			<div className="flex gap-3 lg:gap-4">
				<Link
					{...productLinkProps}
					aria-label={`Ver ${item.title}`}
					className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/60 bg-muted p-1.5 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 lg:size-24"
				>
					{item.image ? (
						<img
							src={item.image}
							alt={item.title}
							width={192}
							height={192}
							loading="lazy"
							decoding="async"
							className="size-full object-contain"
						/>
					) : (
						<ShoppingBag
							className="size-7 text-muted-foreground"
							aria-hidden="true"
						/>
					)}
				</Link>

				<div className="flex min-w-0 flex-1 flex-col gap-1.5 lg:gap-2">
					<div className="flex items-start justify-between gap-2">
						<Link
							{...productLinkProps}
							className="min-w-0 rounded-sm focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
						>
							<h3 className="line-clamp-2 font-display text-base leading-tight font-semibold tracking-tight text-foreground hover:text-primary lg:text-lg">
								{item.title}
							</h3>
						</Link>
						<Button
							type="button"
							variant="ghost"
							size="icon"
							className="-mt-2 -mr-2 size-11 shrink-0 rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
							aria-label={`Quitar ${item.title} del carrito`}
							onClick={() => onRemove(item.productId)}
						>
							<Trash2 data-icon="inline-start" aria-hidden="true" />
						</Button>
					</div>

					<p className="text-sm font-semibold text-primary lg:text-base">
						{formatPrice(item.price)}{" "}
						<span className="text-xs font-normal text-muted-foreground lg:text-sm">
							c/u
						</span>
					</p>

					<div className="mt-1 flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
						<fieldset className="flex items-center gap-0.5 rounded-full border border-border/80 bg-background p-0.5">
							<legend className="sr-only">Cantidad de {item.title}</legend>
							<Button
								type="button"
								variant="ghost"
								size="icon"
								className="size-11 rounded-full text-muted-foreground hover:text-foreground"
								aria-label={`Disminuir cantidad de ${item.title}`}
								disabled={!canDecrease}
								onClick={() =>
									onQuantityChange(item.productId, item.quantity - 1)
								}
							>
								<Minus data-icon="inline-start" aria-hidden="true" />
							</Button>
							<span
								className="min-w-7 text-center text-sm font-semibold tabular-nums"
								aria-live="polite"
								aria-atomic="true"
							>
								{item.quantity}
							</span>
							<Button
								type="button"
								variant="ghost"
								size="icon"
								className="size-11 rounded-full text-muted-foreground hover:text-foreground"
								aria-label={`Aumentar cantidad de ${item.title}`}
								disabled={!canIncrease}
								onClick={() =>
									onQuantityChange(item.productId, item.quantity + 1)
								}
							>
								<Plus data-icon="inline-start" aria-hidden="true" />
							</Button>
						</fieldset>

						<span className="ml-auto shrink-0 text-sm font-bold text-foreground tabular-nums lg:text-base">
							{formatPrice(lineTotal)}
						</span>
					</div>
				</div>
			</div>
		</li>
	);
}
