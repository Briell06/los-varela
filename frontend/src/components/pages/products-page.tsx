import { getRouteApi, useNavigate } from "@tanstack/react-router";
import { PackageSearch } from "lucide-react";
import { useEffect } from "react";
import { useInView } from "react-intersection-observer";
import { CategorySelector } from "#/components/products/category-selector";
import { ProductCard } from "#/components/products/product-card";
import { ProductFilters } from "#/components/products/product-filters";
import { ProductGridSkeleton } from "#/components/products/product-grid-skeleton";
import { ProductSearchForm } from "#/components/products/product-search-form";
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
import { Spinner } from "#/components/ui/spinner";
import { useCategories } from "#/lib/api/categories";
import type { ProductOrdering } from "#/lib/api/params";
import { useInfiniteProducts } from "#/lib/api/products";

const routeApi = getRouteApi("/productos");

export function ProductsPage() {
	const search = routeApi.useSearch();
	const navigate = useNavigate({ from: "/productos" });

	const {
		data,
		isPending,
		isError,
		hasNextPage,
		fetchNextPage,
		isFetchingNextPage,
		isFetchNextPageError,
		refetch,
	} = useInfiniteProducts({
		category: search.category,
		search: search.search,
		min_price: search.min_price,
		max_price: search.max_price,
		ordering: search.ordering,
	});
	const categories = useCategories().data ?? [];

	const products = data?.pages.flatMap((page) => page.results) ?? [];
	const totalCount = data?.pages[0]?.count ?? 0;
	const hasActiveFilters = Boolean(
		search.search ||
			search.category ||
			search.min_price !== undefined ||
			search.max_price !== undefined ||
			search.ordering !== undefined,
	);

	const { ref: loadMoreRef, inView } = useInView({
		rootMargin: "320px 0px",
		threshold: 0,
		skip: !hasNextPage,
	});

	useEffect(() => {
		if (inView && hasNextPage && !isFetchingNextPage && !isFetchNextPageError) {
			void fetchNextPage();
		}
	}, [
		inView,
		hasNextPage,
		isFetchingNextPage,
		isFetchNextPageError,
		fetchNextPage,
	]);

	const handleSearch = (query: string) => {
		void navigate({
			to: "/productos",
			search: (prev) => ({ ...prev, search: query || undefined }),
			resetScroll: true,
		});
	};

	const handleClearAdvancedFilters = () => {
		void navigate({
			to: "/productos",
			search: (prev) => ({
				...prev,
				min_price: undefined,
				max_price: undefined,
				ordering: undefined,
			}),
			resetScroll: true,
		});
	};

	const handleApplyFilters = (filters: {
		min_price?: number;
		max_price?: number;
		ordering?: ProductOrdering;
	}) => {
		void navigate({
			to: "/productos",
			search: (prev) => ({
				...prev,
				min_price: filters.min_price,
				max_price: filters.max_price,
				ordering: filters.ordering,
			}),
			resetScroll: true,
		});
	};

	const clearFilters = () => {
		void navigate({ to: "/productos", search: {}, resetScroll: true });
	};

	return (
		<div className="page-enter flex flex-col gap-5">
			<header className="motion-soft flex items-end justify-between gap-3">
				<div className="flex flex-col gap-1">
					<h1 className="font-display text-3xl font-semibold tracking-tight">
						Productos
					</h1>
					<p className="text-sm text-muted-foreground">
						Encuentra lo que necesitas para tu día a día.
					</p>
				</div>
				{totalCount > 0 ? (
					<Badge
						variant="secondary"
						className="mb-0.5 shrink-0 rounded-full px-2.5 py-1 text-xs"
					>
						{totalCount} {totalCount === 1 ? "producto" : "productos"}
					</Badge>
				) : null}
			</header>

			<section
				aria-label="Buscar y filtrar productos"
				className="motion-soft flex flex-col gap-3 rounded-3xl border border-border/80 bg-card/85 p-3 shadow-sm backdrop-blur-sm"
				style={{ animationDelay: "70ms" }}
			>
				<ProductSearchForm
					key={search.search ?? ""}
					initialQuery={search.search ?? ""}
					onSearch={handleSearch}
				/>
				<CategorySelector
					categories={categories}
					selectedCategory={search.category}
				/>
				<ProductFilters
					key={`${search.min_price ?? ""}-${search.max_price ?? ""}-${search.ordering ?? ""}`}
					minPrice={search.min_price}
					maxPrice={search.max_price}
					ordering={search.ordering}
					onApply={handleApplyFilters}
					onClear={handleClearAdvancedFilters}
				/>
			</section>

			<section aria-label="Listado de productos">
				<h2 className="sr-only">Catálogo de productos</h2>
				{isPending ? (
					<ProductGridSkeleton />
				) : isError && products.length === 0 ? (
					<Empty className="motion-soft rounded-2xl border border-dashed border-border bg-card">
						<EmptyHeader>
							<EmptyMedia variant="icon">
								<PackageSearch aria-hidden="true" />
							</EmptyMedia>
							<EmptyTitle className="font-display">
								No pudimos cargar el catálogo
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
				) : products.length === 0 ? (
					<Empty className="motion-soft rounded-2xl border border-dashed border-border bg-card">
						<EmptyHeader>
							<EmptyMedia variant="icon">
								<PackageSearch aria-hidden="true" />
							</EmptyMedia>
							<EmptyTitle className="font-display">Sin resultados</EmptyTitle>
							<EmptyDescription>
								No encontramos productos con esos filtros. Prueba con otra
								búsqueda, categoría o rango de precio.
							</EmptyDescription>
						</EmptyHeader>
						{hasActiveFilters ? (
							<EmptyContent>
								<Button
									variant="outline"
									className="h-11"
									onClick={clearFilters}
								>
									Limpiar filtros
								</Button>
							</EmptyContent>
						) : null}
					</Empty>
				) : (
					<>
						<ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
							{products.map((product, index) => (
								<ProductCard key={product.id} product={product} index={index} />
							))}
						</ul>

						<div
							ref={loadMoreRef}
							className="flex min-h-14 items-center justify-center pt-3 pb-1"
							aria-live="polite"
						>
							{isFetchingNextPage ? (
								<span className="flex items-center gap-2 text-sm text-muted-foreground">
									<Spinner aria-label="Cargando más productos" />
									Cargando más productos...
								</span>
							) : isFetchNextPageError ? (
								<Button
									variant="outline"
									className="h-11 rounded-full"
									onClick={() => void fetchNextPage()}
								>
									Reintentar
								</Button>
							) : hasNextPage ? (
								<span className="sr-only">
									Desplázate para cargar más productos
								</span>
							) : (
								<span className="text-xs text-muted-foreground">
									Eso es todo por ahora.
								</span>
							)}
						</div>
					</>
				)}
			</section>
		</div>
	);
}
