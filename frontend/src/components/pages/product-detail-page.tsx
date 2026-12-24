import {
	type ErrorComponentProps,
	getRouteApi,
	Link,
	useCanGoBack,
	useRouter,
} from "@tanstack/react-router";
import {
	ArrowLeft,
	ChevronRight,
	HeartHandshake,
	PackageSearch,
	ShieldCheck,
	TriangleAlert,
} from "lucide-react";
import { ProductPurchasePanel } from "#/components/products/product-purchase-panel";
import { RelatedProductsCarousel } from "#/components/products/related-products-carousel";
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
import { Skeleton } from "#/components/ui/skeleton";
import { formatPrice } from "#/lib/format";

const routeApi = getRouteApi("/productos_/$productId");

export function ProductDetailPage() {
	const { product } = routeApi.useLoaderData();
	const router = useRouter();
	const canGoBack = useCanGoBack();
	const fakePrice = product.fake_price;
	const discount =
		fakePrice !== null && fakePrice > product.price && fakePrice > 0
			? Math.round((1 - product.price / fakePrice) * 100)
			: null;
	const savings =
		discount !== null && fakePrice !== null ? fakePrice - product.price : null;

	const handleBack = () => {
		if (canGoBack) {
			router.history.back();
			return;
		}
		void router.navigate({ to: "/productos" });
	};

	return (
		<div className="page-enter flex flex-col gap-5">
			<div className="motion-rise flex items-center justify-between gap-3">
				<Button
					type="button"
					variant="ghost"
					size="sm"
					className="-ml-2 h-11 rounded-full px-3 text-sm font-semibold text-muted-foreground hover:text-foreground"
					aria-label="Volver"
					onClick={handleBack}
				>
					<ArrowLeft data-icon="inline-start" aria-hidden="true" />
					Volver
				</Button>
				<Button
					asChild
					variant="outline"
					size="sm"
					className="h-11 max-w-[60%] rounded-full border-border/80 bg-card px-3.5 text-xs font-semibold text-secondary-foreground hover:bg-secondary hover:text-primary"
				>
					<Link
						to="/productos"
						search={{ category: product.category_id }}
						aria-label={`Ver productos de ${product.category}`}
					>
						<span className="truncate">{product.category}</span>
					</Link>
				</Button>
			</div>

			<nav
				aria-label="Ruta de navegación"
				className="motion-fade flex flex-wrap items-center gap-1 text-xs font-medium text-muted-foreground"
				style={{ animationDelay: "40ms" }}
			>
				<Link
					to="/"
					className="rounded-sm hover:text-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
				>
					Inicio
				</Link>
				<ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
				<Link
					to="/productos"
					className="rounded-sm hover:text-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
				>
					Productos
				</Link>
				<ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
				<span
					aria-current="page"
					className="max-w-[10rem] min-w-0 truncate text-foreground/80 sm:max-w-xs"
				>
					{product.title}
				</span>
			</nav>

			<div className="motion-media relative overflow-hidden rounded-[2rem] border border-border/80 bg-card shadow-2xl shadow-primary/15">
				<div className="relative flex aspect-square items-center justify-center overflow-hidden bg-gradient-to-br from-secondary/70 via-card to-muted p-5 sm:p-8">
					<img
						src={product.image}
						alt={product.title}
						width={800}
						height={800}
						fetchPriority="high"
						decoding="async"
						className="size-full object-contain drop-shadow-md motion-safe:transition-transform motion-safe:duration-500 motion-safe:hover:scale-[1.015]"
					/>
					{discount !== null ? (
						<Badge className="absolute top-4 left-4 bg-accent text-accent-foreground shadow-sm">
							-{discount}%
						</Badge>
					) : null}
				</div>
			</div>

			<section
				className="motion-soft flex flex-col gap-5"
				style={{ animationDelay: "100ms" }}
			>
				<div className="flex flex-col gap-2.5">
					<h1 className="font-display text-3xl leading-[1.05] font-semibold tracking-[-0.02em] text-balance sm:text-4xl">
						{product.title}
					</h1>
					<p className="text-base leading-relaxed text-muted-foreground">
						{product.description}
					</p>
				</div>

				<div className="flex flex-wrap items-end gap-x-3 gap-y-1.5">
					{fakePrice !== null && fakePrice > product.price ? (
						<span className="text-base text-muted-foreground line-through">
							{formatPrice(fakePrice)}
						</span>
					) : null}
					<span className="font-display text-3xl font-semibold tracking-tight text-primary">
						{formatPrice(product.price)}
					</span>
					{savings !== null ? (
						<Badge
							variant="secondary"
							className="mb-1 rounded-full px-2.5 py-1 text-xs"
						>
							Ahorras {formatPrice(savings)}
						</Badge>
					) : null}
				</div>
			</section>

			<ProductPurchasePanel product={product} />

			<section
				aria-label="Nuestra promesa"
				className="motion-soft grid grid-cols-2 gap-2"
				style={{ animationDelay: "220ms" }}
			>
				<div className="flex items-center gap-2 rounded-2xl border border-border/70 bg-card/70 px-3 py-2.5 text-xs font-medium text-muted-foreground">
					<ShieldCheck
						className="size-4 shrink-0 text-primary"
						aria-hidden="true"
					/>
					Compra sencilla
				</div>
				<div className="flex items-center gap-2 rounded-2xl border border-border/70 bg-card/70 px-3 py-2.5 text-xs font-medium text-muted-foreground">
					<HeartHandshake
						className="size-4 shrink-0 text-primary"
						aria-hidden="true"
					/>
					Atención cercana
				</div>
			</section>

			<RelatedProductsCarousel product={product} />
		</div>
	);
}

export function ProductDetailSkeleton() {
	return (
		<output
			className="motion-fade flex flex-col gap-5"
			aria-label="Cargando producto"
		>
			<div className="flex items-center justify-between gap-3">
				<Skeleton className="h-11 w-28 rounded-full" />
				<Skeleton className="h-11 w-24 rounded-full" />
			</div>
			<Skeleton className="aspect-square w-full rounded-[2rem]" />
			<div className="flex flex-col gap-2.5">
				<Skeleton className="h-9 w-4/5" />
				<Skeleton className="h-4 w-full" />
				<Skeleton className="h-4 w-5/6" />
				<Skeleton className="mt-1 h-8 w-36" />
			</div>
			<Skeleton className="h-48 w-full rounded-3xl" />
		</output>
	);
}

export function ProductDetailNotFound() {
	return (
		<Empty className="motion-soft rounded-2xl border border-dashed border-border bg-card">
			<EmptyHeader>
				<EmptyMedia variant="icon">
					<PackageSearch aria-hidden="true" />
				</EmptyMedia>
				<EmptyTitle className="font-display">Producto no encontrado</EmptyTitle>
				<EmptyDescription>
					Puede que ya no esté disponible o que el enlace haya cambiado.
				</EmptyDescription>
			</EmptyHeader>
			<EmptyContent>
				<Button asChild className="h-11 rounded-full">
					<Link to="/productos">Ver productos</Link>
				</Button>
			</EmptyContent>
		</Empty>
	);
}

export function ProductDetailError({ reset }: ErrorComponentProps) {
	return (
		<Empty className="rounded-2xl border border-dashed border-border bg-card">
			<EmptyHeader>
				<EmptyMedia variant="icon">
					<TriangleAlert aria-hidden="true" />
				</EmptyMedia>
				<EmptyTitle className="font-display">
					No pudimos cargar el producto
				</EmptyTitle>
				<EmptyDescription>
					Revisa tu conexión e inténtalo de nuevo.
				</EmptyDescription>
			</EmptyHeader>
			<EmptyContent>
				<Button className="h-11 rounded-full" onClick={reset}>
					Reintentar
				</Button>
				<Button asChild variant="outline" className="h-11 rounded-full">
					<Link to="/productos">Volver a productos</Link>
				</Button>
			</EmptyContent>
		</Empty>
	);
}
