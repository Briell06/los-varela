import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { Badge } from "#/components/ui/badge";
import { useAdminStore } from "#/lib/admin-store";
import {
	selectSubtotal,
	selectTotalItems,
	useCartStore,
} from "#/lib/cart-store";
import { formatPrice } from "#/lib/format";
import { selectShippingLocation, useUserStore } from "#/lib/user-store";

function JsonBlock({ value }: { value: unknown }) {
	return (
		<pre className="max-h-64 overflow-auto rounded-xl border border-border/70 bg-muted/50 p-3 font-mono text-[11px] leading-relaxed break-words whitespace-pre-wrap">
			{JSON.stringify(value, null, 2)}
		</pre>
	);
}

interface StoreSectionProps {
	title: string;
	badges: ReactNode;
	children: ReactNode;
}

function StoreSection({ title, badges, children }: StoreSectionProps) {
	return (
		<details
			open
			className="group rounded-2xl border border-border/80 bg-card text-card-foreground shadow-sm"
		>
			<summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-2xl px-4 py-3 text-sm font-semibold focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
				<span className="flex items-center gap-2">
					<ChevronDown
						className="size-4 text-muted-foreground transition-transform group-open:rotate-180"
						aria-hidden="true"
					/>
					{title}
				</span>
				<span className="flex flex-wrap items-center justify-end gap-1.5">
					{badges}
				</span>
			</summary>
			<div className="border-t border-border/70 px-4 py-3">{children}</div>
		</details>
	);
}

export function ZustandDevtoolsPanel() {
	const items = useCartStore((state) => state.items);
	const totalItems = useCartStore(selectTotalItems);
	const subtotal = useCartStore(selectSubtotal);
	const receiverName = useUserStore((state) => state.receiverName);
	const senderPhone = useUserStore((state) => state.senderPhone);
	const receiverPhone = useUserStore((state) => state.receiverPhone);
	const addressId = useUserStore((state) => state.addressId);
	const address = useUserStore((state) => state.address);
	const shippingLocation = useUserStore(selectShippingLocation);
	const adminToken = useAdminStore((state) => state.token);

	const cartState = {
		items,
		totalItems,
		subtotal,
	};

	const userState = {
		receiverName,
		senderPhone,
		receiverPhone,
		addressId,
		address,
		shippingLocation,
	};

	const adminState = {
		token: adminToken,
	};

	return (
		<div className="flex h-full min-h-0 flex-col gap-4 overflow-y-auto bg-background p-4 text-foreground">
			<header className="flex flex-col gap-1">
				<div className="flex items-center justify-between gap-2">
					<h2 className="font-display text-xl font-semibold tracking-tight">
						Zustand stores
					</h2>
					<Badge variant="secondary" className="rounded-full">
						En vivo
					</Badge>
				</div>
				<p className="text-xs leading-relaxed text-muted-foreground">
					Estado actual de los stores locales. Los cambios se actualizan en
					tiempo real.
				</p>
			</header>

			<div className="flex flex-col gap-3">
				<StoreSection
					title="Carrito"
					badges={
						<>
							<Badge variant="secondary" className="rounded-full">
								{totalItems} {totalItems === 1 ? "artículo" : "artículos"}
							</Badge>
							<Badge variant="outline" className="rounded-full">
								{formatPrice(subtotal)}
							</Badge>
						</>
					}
				>
					<JsonBlock value={cartState} />
				</StoreSection>

				<StoreSection
					title="Usuario / entrega"
					badges={
						<Badge
							variant={shippingLocation ? "secondary" : "outline"}
							className="rounded-full"
						>
							{shippingLocation?.name ?? "Sin dirección"}
						</Badge>
					}
				>
					<JsonBlock value={userState} />
				</StoreSection>

				<StoreSection
					title="Administración"
					badges={
						<Badge
							variant={adminToken ? "secondary" : "outline"}
							className="rounded-full"
						>
							{adminToken ? "Sesión activa" : "Sin sesión"}
						</Badge>
					}
				>
					<JsonBlock value={adminState} />
				</StoreSection>
			</div>
		</div>
	);
}

const zustandDevtools = {
	id: "zustand",
	name: "Zustand",
	render: <ZustandDevtoolsPanel />,
};

export default zustandDevtools;
