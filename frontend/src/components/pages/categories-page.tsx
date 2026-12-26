import { type ErrorComponentProps, Link } from "@tanstack/react-router";
import { LayoutGrid, PackageSearch, TriangleAlert } from "lucide-react";
import { CategoriesGridSkeleton } from "#/components/categories/categories-grid-skeleton";
import { CategoryCard } from "#/components/categories/category-card";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/components/ui/empty";
import { useCategories } from "#/lib/api/categories";

export function CategoriesPage() {
	const { data, isPending, isError, refetch } = useCategories();
	const categories = data ?? [];

	return (
		<div className="page-enter flex flex-col gap-5 lg:gap-7">
			<header className="motion-soft flex items-end justify-between gap-3 lg:items-center lg:gap-4">
				<div className="flex flex-col gap-1">
					<h1 className="font-display text-3xl font-semibold tracking-tight lg:text-5xl lg:leading-[1.05]">
						Categorías
					</h1>
					<p className="text-sm text-muted-foreground lg:text-base">
						Encuentra lo que buscas por tipo de producto.
					</p>
				</div>
				{categories.length > 0 ? (
					<Badge
						variant="secondary"
						className="mb-0.5 shrink-0 rounded-full px-2.5 py-1 text-xs lg:mb-0 lg:h-8 lg:px-3.5 lg:text-sm"
					>
						{categories.length}{" "}
						{categories.length === 1 ? "categoría" : "categorías"}
					</Badge>
				) : null}
			</header>

			{isPending ? (
				<CategoriesGridSkeleton />
			) : isError && categories.length === 0 ? (
				<Empty className="motion-soft rounded-2xl border border-dashed border-border bg-card">
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<TriangleAlert aria-hidden="true" />
						</EmptyMedia>
						<EmptyTitle className="font-display">
							No pudimos cargar las categorías
						</EmptyTitle>
						<EmptyDescription>
							Revisa tu conexión e inténtalo de nuevo.
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						<Button
							variant="outline"
							className="h-11"
							onClick={() => void refetch()}
						>
							Reintentar
						</Button>
					</EmptyContent>
				</Empty>
			) : categories.length === 0 ? (
				<Empty className="motion-soft rounded-2xl border border-dashed border-border bg-card">
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<PackageSearch aria-hidden="true" />
						</EmptyMedia>
						<EmptyTitle className="font-display">
							Aún no hay categorías
						</EmptyTitle>
						<EmptyDescription>
							Vuelve pronto para descubrir las categorías de la tienda.
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						<Button asChild variant="outline" className="h-11">
							<Link to="/productos">Ver productos</Link>
						</Button>
					</EmptyContent>
				</Empty>
			) : (
				<>
					<h2 className="sr-only">Todas las categorías</h2>
					<ul
						aria-label="Categorías de productos"
						className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-3 xl:grid-cols-5"
					>
						{categories.map((category, index) => (
							<CategoryCard
								key={category.id}
								category={category}
								index={index}
							/>
						))}
					</ul>

					<section
						aria-label="Explorar el catálogo"
						className="scroll-reveal flex flex-col gap-4 rounded-3xl border border-border/80 bg-secondary/60 p-5 shadow-sm lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:rounded-[2rem] lg:p-8 xl:px-10"
					>
						<div className="flex flex-col gap-1.5 lg:max-w-2xl">
							<h2 className="font-display text-2xl font-semibold tracking-tight lg:text-3xl">
								¿Buscas algo en específico?
							</h2>
							<p className="text-sm leading-relaxed text-muted-foreground lg:text-base">
								Explora el catálogo completo o usa la búsqueda para encontrar un
								producto por nombre.
							</p>
						</div>
						<Button
							asChild
							variant="outline"
							className="h-11 w-full rounded-full bg-card sm:w-fit lg:h-12 lg:shrink-0 lg:px-5 lg:text-base"
						>
							<Link to="/productos">
								<LayoutGrid data-icon="inline-start" aria-hidden="true" />
								Ver todos los productos
							</Link>
						</Button>
					</section>
				</>
			)}
		</div>
	);
}

export function CategoriesPageError({ reset }: ErrorComponentProps) {
	return (
		<Empty className="motion-soft mx-auto w-full max-w-3xl rounded-[2rem] border border-dashed border-border bg-card px-6 py-12 md:py-16">
			<EmptyHeader className="gap-3">
				<EmptyMedia variant="icon">
					<TriangleAlert aria-hidden="true" />
				</EmptyMedia>
				<h1 className="font-display text-2xl font-medium tracking-tight md:text-3xl">
					No pudimos cargar las categorías
				</h1>
				<EmptyDescription className="text-base">
					Revisa tu conexión e inténtalo de nuevo.
				</EmptyDescription>
			</EmptyHeader>
			<EmptyContent>
				<Button className="h-11 rounded-full" onClick={reset}>
					Reintentar
				</Button>
				<Button asChild variant="outline" className="h-11 rounded-full">
					<Link to="/productos">Ver productos</Link>
				</Button>
			</EmptyContent>
		</Empty>
	);
}
