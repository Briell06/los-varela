import { Link } from "@tanstack/react-router";
import { ShoppingCart } from "lucide-react";
import { Badge } from "#/components/ui/badge";
import { buttonVariants } from "#/components/ui/button";
import { selectTotalItems, useCartStore } from "#/lib/cart-store";
import { cn } from "#/lib/utils";

interface HeaderNavItem {
	to: "/" | "/productos" | "/categorias";
	label: string;
	exact?: boolean;
}

const headerNavItems: HeaderNavItem[] = [
	{ to: "/", label: "Inicio", exact: true },
	{ to: "/productos", label: "Productos" },
	{ to: "/categorias", label: "Categorías" },
];

export function SiteHeader() {
	const totalItems = useCartStore(selectTotalItems);
	const cartLabel =
		totalItems > 0
			? `Carrito, ${totalItems} ${totalItems === 1 ? "artículo" : "artículos"}`
			: "Carrito";

	return (
		<header className="sticky top-0 z-40 hidden border-b border-border/70 bg-background md:block">
			<div className="mx-auto grid h-[4.5rem] w-full max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-6 px-6 lg:px-8">
				<Link
					to="/"
					activeOptions={{ exact: true, includeSearch: false }}
					aria-label="Los Varela, inicio"
					className="flex w-fit items-center gap-3 rounded-full focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
				>
					<img
						src="/logo.jpg"
						alt=""
						width={40}
						height={40}
						className="size-10 rounded-full object-cover ring-1 ring-primary/20"
					/>
					<span className="font-display text-2xl font-semibold tracking-tight">
						Los Varela
					</span>
				</Link>

				<nav aria-label="Navegación principal">
					<ul className="flex items-center gap-1">
						{headerNavItems.map((item) => (
							<li key={item.to}>
								<Link
									to={item.to}
									activeOptions={{
										exact: item.exact ?? false,
										includeSearch: false,
									}}
									className="inline-flex rounded-full focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
								>
									{({ isActive }) => (
										<span
											className={cn(
												"inline-flex h-10 items-center rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors duration-200",
												isActive
													? "bg-secondary text-primary"
													: "text-muted-foreground hover:bg-secondary/70 hover:text-primary",
											)}
										>
											{item.label}
										</span>
									)}
								</Link>
							</li>
						))}
					</ul>
				</nav>

				<div className="flex items-center justify-end">
					<Link
						to="/carrito"
						activeOptions={{ exact: true, includeSearch: false }}
						aria-label={cartLabel}
						className={cn(
							buttonVariants({ variant: "outline", size: "lg" }),
							"h-11 rounded-full border-border/80 bg-card px-4 text-sm font-semibold text-secondary-foreground shadow-sm hover:bg-secondary hover:text-primary focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
						)}
					>
						<ShoppingCart data-icon="inline-start" aria-hidden="true" />
						<span>Carrito</span>
						{totalItems > 0 ? (
							<Badge
								key={totalItems}
								aria-hidden="true"
								className="cart-badge-pop h-5 min-w-5 justify-center rounded-full bg-primary px-1.5 text-xs font-semibold text-primary-foreground tabular-nums"
							>
								{totalItems > 99 ? "99+" : totalItems}
							</Badge>
						) : null}
					</Link>
				</div>
			</div>
		</header>
	);
}
