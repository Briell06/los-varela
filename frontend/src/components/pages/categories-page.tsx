import { Link } from "@tanstack/react-router";
import { LayoutGrid } from "lucide-react";
import { Button } from "#/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/components/ui/empty";

export function CategoriesPage() {
	return (
		<div className="flex flex-col gap-6">
			<header className="flex flex-col gap-1.5">
				<h1 className="font-display text-3xl font-semibold tracking-tight">
					Categorías
				</h1>
				<p className="text-sm text-muted-foreground">
					Explora la tienda por tipo de producto.
				</p>
			</header>

			<Empty className="rounded-2xl border border-dashed border-border bg-card">
				<EmptyHeader>
					<EmptyMedia variant="icon">
						<LayoutGrid aria-hidden="true" />
					</EmptyMedia>
					<EmptyTitle className="font-display">
						Categorías en preparación
					</EmptyTitle>
					<EmptyDescription>
						Muy pronto podrás navegar por todas las categorías de la tienda.
					</EmptyDescription>
				</EmptyHeader>
				<EmptyContent>
					<Button asChild variant="outline" className="h-11">
						<Link to="/productos">Ver productos</Link>
					</Button>
				</EmptyContent>
			</Empty>
		</div>
	);
}
