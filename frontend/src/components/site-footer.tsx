import { Link } from "@tanstack/react-router";

interface FooterNavItem {
	to: "/" | "/productos" | "/categorias" | "/carrito";
	label: string;
	exact?: boolean;
}

const footerNavItems: FooterNavItem[] = [
	{ to: "/", label: "Inicio", exact: true },
	{ to: "/productos", label: "Productos" },
	{ to: "/categorias", label: "Categorías" },
	{ to: "/carrito", label: "Carrito" },
];

export function SiteFooter() {
	return (
		<footer className="hidden border-t border-border/70 bg-background md:block">
			<div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-6 py-10 lg:px-8">
				<div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
					<div className="flex max-w-sm flex-col gap-3">
						<Link
							to="/"
							activeOptions={{ exact: true, includeSearch: false }}
							aria-label="Los Varela, inicio"
							className="flex w-fit items-center gap-2.5 rounded-full focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
						>
							<img
								src="/logo.jpg"
								alt=""
								width={36}
								height={36}
								className="size-9 rounded-full object-cover ring-1 ring-primary/20"
							/>
							<span className="font-display text-xl font-semibold tracking-tight">
								Los Varela
							</span>
						</Link>
						<p className="text-sm leading-relaxed text-muted-foreground">
							Productos prácticos y duraderos para tu hogar y tu rutina,
							reunidos en una tienda sencilla de recorrer.
						</p>
					</div>

					<nav aria-label="Enlaces del pie de página">
						<ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
							{footerNavItems.map((item) => (
								<li key={item.to}>
									<Link
										to={item.to}
										activeOptions={{
											exact: item.exact ?? false,
											includeSearch: false,
										}}
										className="inline-flex min-h-7 items-center rounded-sm text-sm font-semibold text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
									>
										{item.label}
									</Link>
								</li>
							))}
						</ul>
					</nav>
				</div>

				<div className="flex flex-col gap-2 border-t border-border/60 pt-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
					<span>© {new Date().getFullYear()} Los Varela</span>
					<span>Hecho para tu día a día.</span>
				</div>
			</div>
		</footer>
	);
}
