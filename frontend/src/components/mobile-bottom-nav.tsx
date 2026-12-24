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
];

const cartItem: NavItem = {
	to: "/carrito",
	label: "Carrito",
	icon: ShoppingCart,
};

export function MobileBottomNav() {
	const totalItems = useCartStore(selectTotalItems);
	const items = totalItems > 0 ? [...navItems, cartItem] : navItems;

	return (
		<nav
			aria-label="Navegación principal"
			className="mobile-nav-pill fixed inset-x-4 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-50 mx-auto flex max-w-md items-stretch gap-1 rounded-full border border-border/80 bg-card/95 p-2 backdrop-blur-xl md:hidden"
		>
			<ul className="flex w-full min-w-0 items-stretch gap-1">
				{items.map((item) => {
					const Icon = item.icon;
					const isCart = item.to === "/carrito";

					return (
						<li key={item.to} className="min-w-0 flex-1">
							<Link
								to={item.to}
								activeOptions={{ exact: item.exact ?? false }}
								aria-label={
									isCart
										? `Carrito, ${totalItems} ${totalItems === 1 ? "artículo" : "artículos"}`
										: undefined
								}
								className="block"
							>
								{({ isActive }) => (
									<span
										className={cn(
											buttonVariants({
												variant: isActive ? "secondary" : "ghost",
												size: "lg",
											}),
											"flex h-auto min-h-14 w-full flex-col gap-1 rounded-full px-2 py-2 text-xs font-semibold",
											isActive
												? "text-primary shadow-sm"
												: "text-muted-foreground hover:bg-secondary hover:text-primary",
										)}
									>
										<span className="relative inline-flex">
											<Icon className="size-5" aria-hidden="true" />
											{isCart ? (
												<Badge
													aria-hidden="true"
													className="absolute -top-2 -right-2.5 h-5 min-w-5 justify-center px-1 text-xs tabular-nums"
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
