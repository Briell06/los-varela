import { Link } from "@tanstack/react-router";
import {
	House,
	LayoutGrid,
	type LucideIcon,
	ShoppingBag,
	ShoppingCart,
} from "lucide-react";
import { Badge } from "#/components/ui/badge";
import { buttonVariants } from "#/components/ui/button";
import { selectTotalItems, useCartStore } from "#/lib/cart-store";
import { cn } from "#/lib/utils";

interface NavItem {
	to: "/" | "/productos" | "/categorias" | "/carrito";
	label: string;
	icon: LucideIcon;
	exact?: boolean;
}

const navItems: NavItem[] = [
	{ to: "/", label: "Inicio", icon: House, exact: true },
	{ to: "/productos", label: "Productos", icon: ShoppingBag },
	{ to: "/categorias", label: "Categorías", icon: LayoutGrid },
	{ to: "/carrito", label: "Carrito", icon: ShoppingCart },
];

export function MobileBottomNav() {
	const totalItems = useCartStore(selectTotalItems);

	return (
		<nav
			aria-label="Navegación principal"
			className="mobile-nav-pill fixed inset-x-2 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-50 mx-auto flex max-w-md items-stretch gap-1 rounded-full border border-border/80 bg-card p-2 min-[380px]:inset-x-4 md:hidden"
		>
			<ul className="flex w-full min-w-0 items-stretch gap-0.5">
				{navItems.map((item) => {
					const Icon = item.icon;
					const isCart = item.to === "/carrito";

					return (
						<li key={item.to} className="min-w-0 flex-1">
							<Link
								to={item.to}
								activeOptions={{ exact: item.exact ?? false }}
								aria-label={
									isCart && totalItems > 0
										? `Carrito, ${totalItems} ${totalItems === 1 ? "artículo" : "artículos"}`
										: undefined
								}
								className="block rounded-full focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
							>
								{({ isActive }) => (
									<span
										className={cn(
											buttonVariants({
												variant: isActive ? "secondary" : "ghost",
												size: "lg",
											}),
											"flex h-auto min-h-14 w-full flex-col gap-1 rounded-full px-1 py-2 text-[11px] font-semibold min-[380px]:px-1.5 min-[380px]:text-xs",
											isActive
												? "text-primary shadow-sm"
												: "text-muted-foreground hover:bg-secondary hover:text-primary",
										)}
									>
										<span className="relative inline-flex">
											<Icon className="size-5" aria-hidden="true" />
											{isCart && totalItems > 0 ? (
												<Badge
													key={totalItems}
													aria-hidden="true"
													className="cart-badge-pop absolute -top-2 -right-2.5 h-5 min-w-5 justify-center px-1 text-xs tabular-nums"
												>
													{totalItems > 99 ? "99+" : totalItems}
												</Badge>
											) : null}
										</span>
										<span className="max-w-full truncate">{item.label}</span>
									</span>
								)}
							</Link>
						</li>
					);
				})}
			</ul>
		</nav>
	);
}
