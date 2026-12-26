import { Link } from "@tanstack/react-router";
import { ArrowLeft, Info, MessageCircle } from "lucide-react";
import { CartClearButton } from "#/components/cart/cart-clear-button";
import { Button } from "#/components/ui/button";
import {
	Card,
	CardContent,
	CardFooter,
	CardHeader,
} from "#/components/ui/card";
import { Separator } from "#/components/ui/separator";
import type { CartItem } from "#/lib/cart-store";
import type { DeliveryLocation } from "#/lib/delivery-locations";
import { formatPrice } from "#/lib/format";
import { hasCompleteUserInfo, type UserInfo } from "#/lib/user-store";
import { buildWhatsAppOrderUrl, getWhatsAppPhoneNumber } from "#/lib/whatsapp";

interface CartSummaryProps {
	items: CartItem[];
	userInfo: UserInfo;
	totalItems: number;
	subtotal: number;
	shippingLocation?: DeliveryLocation;
	onClearCart: () => void;
}

export function CartSummary({
	items,
	userInfo,
	totalItems,
	subtotal,
	shippingLocation,
	onClearCart,
}: CartSummaryProps) {
	const shippingCost = shippingLocation?.price ?? 0;
	const total = subtotal + shippingCost;
	const whatsappPhone = getWhatsAppPhoneNumber();
	const hasWhatsAppNumber = whatsappPhone !== null;
	const hasItems = items.length > 0 && items.every((item) => item.quantity > 0);
	const hasUserInfo = hasCompleteUserInfo(userInfo);
	const hasShippingLocation = Boolean(shippingLocation);
	const canPurchase =
		hasItems && hasWhatsAppNumber && hasUserInfo && hasShippingLocation;
	const whatsappUrl =
		canPurchase && whatsappPhone && shippingLocation
			? buildWhatsAppOrderUrl(
					{
						items,
						userInfo,
						shippingLocation,
						subtotal,
						shippingCost,
						total,
					},
					whatsappPhone,
				)
			: null;
	const whatsappHint = !hasItems
		? "Agrega al menos un producto para poder comprar."
		: !hasWhatsAppNumber
			? "La compra por WhatsApp no está disponible por el momento."
			: !hasShippingLocation && !hasUserInfo
				? "Completa tus datos de entrega y guarda los cambios para continuar."
				: !hasShippingLocation
					? "Selecciona un lugar de entrega para continuar."
					: !hasUserInfo
						? "Completa y guarda tu nombre, teléfonos y dirección exacta para continuar."
						: "Se abrirá WhatsApp con el resumen de tu pedido para confirmarlo.";

	return (
		<section
			aria-labelledby="cart-summary-heading"
			className="motion-soft"
			style={{ animationDelay: "140ms" }}
		>
			<Card className="gap-4 border-border/80 bg-card py-4 shadow-sm lg:gap-5 lg:rounded-[1.75rem] lg:py-5">
				<CardHeader className="px-4 lg:px-5">
					<h2
						id="cart-summary-heading"
						className="font-display text-xl font-semibold tracking-tight lg:text-2xl"
					>
						Resumen
					</h2>
				</CardHeader>

				<CardContent className="flex flex-col gap-3 px-4 lg:gap-4 lg:px-5">
					<dl className="flex flex-col gap-2 text-sm lg:text-base">
						<div className="flex items-center justify-between gap-3">
							<dt className="text-muted-foreground">
								Artículos ({totalItems})
							</dt>
							<dd className="font-medium tabular-nums">
								{formatPrice(subtotal)}
							</dd>
						</div>
						<div className="flex items-start justify-between gap-3">
							<dt className="flex min-w-0 flex-col gap-0.5">
								<span className="text-muted-foreground">Envío</span>
								<span className="text-xs leading-snug text-muted-foreground/90">
									{shippingLocation
										? shippingLocation.name
										: "Selecciona un lugar de entrega"}
								</span>
								{userInfo.address.trim() ? (
									<span className="text-xs leading-snug break-words text-muted-foreground/90">
										Dirección exacta: {userInfo.address.trim()}
									</span>
								) : null}
							</dt>
							<dd className="shrink-0 font-medium tabular-nums">
								{shippingLocation ? formatPrice(shippingCost) : "—"}
							</dd>
						</div>
					</dl>

					<Separator />

					<div className="flex items-end justify-between gap-3">
						<span className="text-base font-semibold text-foreground lg:text-lg">
							Total
						</span>
						<span className="font-display text-2xl font-semibold tracking-tight text-primary tabular-nums lg:text-3xl">
							{formatPrice(total)}
						</span>
					</div>

					<div className="flex flex-col gap-2 pt-1">
						{whatsappUrl ? (
							<Button
								asChild
								size="lg"
								className="h-12 w-full rounded-full text-base shadow-md shadow-primary/20 active:scale-[0.99]"
							>
								<a
									href={whatsappUrl}
									target="_blank"
									rel="noopener noreferrer"
									aria-describedby="whatsapp-order-note"
								>
									<MessageCircle data-icon="inline-start" aria-hidden="true" />
									Comprar por WhatsApp
									<span className="sr-only">
										{" "}
										(se abre en una pestaña nueva)
									</span>
								</a>
							</Button>
						) : (
							<Button
								type="button"
								size="lg"
								disabled
								aria-describedby="whatsapp-order-note"
								className="h-12 w-full rounded-full text-base disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100"
							>
								<MessageCircle data-icon="inline-start" aria-hidden="true" />
								Comprar por WhatsApp
							</Button>
						)}
						<p
							id="whatsapp-order-note"
							aria-live="polite"
							className="flex items-start justify-center gap-1.5 text-center text-xs leading-relaxed text-muted-foreground"
						>
							{whatsappUrl ? null : (
								<Info
									className="mt-0.5 size-3.5 shrink-0 text-primary/70"
									aria-hidden="true"
								/>
							)}
							<span>{whatsappHint}</span>
						</p>
					</div>
				</CardContent>

				<CardFooter className="flex flex-col items-stretch gap-2 px-4 sm:flex-row sm:items-center sm:justify-between lg:px-5">
					<Button
						asChild
						variant="ghost"
						className="h-11 w-full justify-center rounded-full px-3 text-sm font-semibold text-muted-foreground hover:text-foreground sm:w-auto"
					>
						<Link to="/productos">
							<ArrowLeft data-icon="inline-start" aria-hidden="true" />
							Seguir comprando
						</Link>
					</Button>
					<CartClearButton onConfirm={onClearCart} />
				</CardFooter>
			</Card>
		</section>
	);
}
