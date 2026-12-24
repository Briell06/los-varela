import { Link } from "@tanstack/react-router";
import { ShoppingBag } from "lucide-react";
import { Button } from "#/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/components/ui/empty";

export function ProductsPage() {
	return (
		<div className="flex flex-col gap-6">
			<header className="flex flex-col gap-1.5">
				<h1 className="font-display text-3xl font-semibold tracking-tight">
					Productos
				</h1>
				<p className="text-sm text-muted-foreground">
					Todo el catálogo de Los Varela en un solo lugar.
				</p>
			</header>

			<Empty className="rounded-2xl border border-dashed border-border bg-card">
				<EmptyHeader>
					<EmptyMedia variant="icon">
						<ShoppingBag aria-hidden="true" />
					</EmptyMedia>
					<EmptyTitle className="font-display">
						Catálogo en preparación
					</EmptyTitle>
					<EmptyDescription>
						Muy pronto podrás explorar aquí todos los productos disponibles.
					</EmptyDescription>
				</EmptyHeader>
				<EmptyContent>
					<Button asChild variant="outline" className="h-11">
						<Link to="/categorias">Explorar categorías</Link>
					</Button>
				</EmptyContent>
			</Empty>
		</div>
	);
}
