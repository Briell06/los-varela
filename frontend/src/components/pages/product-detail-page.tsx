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
} from "#/components/ui/empty";
import { Skeleton } from "#/components/ui/skeleton";
import { formatPrice } from "#/lib/format";

const routeApi = getRouteApi("/productos_/$slug");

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
		<div className="page-enter flex flex-col gap-5 lg:gap-8">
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
					className="h-11 max-w-[60%] rounded-full border-border/80 bg-card px-3.5 text-xs font-semibold text-secondary-foreground hover:bg-secondary hover:text-primary lg:hidden"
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

			<div className="grid gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start lg:gap-10 xl:gap-14">
				<div className="flex min-w-0 flex-col gap-5">
					<nav
						aria-label="Ruta de navegación"
						className="motion-fade flex flex-wrap items-center gap-1 text-xs font-medium text-muted-foreground lg:text-sm"
						style={{ animationDelay: "40ms" }}
					>
						<Link
							to="/"
							className="inline-flex min-h-7 items-center rounded-sm hover:text-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
						>
							Inicio
						</Link>
						<ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
						<Link
							to="/productos"
							className="inline-flex min-h-7 items-center rounded-sm hover:text-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
						>
							Productos
						</Link>
						<ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
						<span
							aria-current="page"
							className="max-w-[10rem] min-w-0 truncate text-foreground/80 sm:max-w-xs lg:max-w-sm"
						>
							{product.title}
						</span>
					</nav>

					<div className="motion-media relative overflow-hidden rounded-[2rem] border border-border/80 bg-card shadow-2xl shadow-primary/15 lg:rounded-[2.5rem]">
						<div className="relative flex aspect-square items-center justify-center overflow-hidden bg-gradient-to-br from-secondary/70 via-card to-muted p-5 sm:p-8 lg:p-8 xl:p-10">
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
								<Badge className="absolute top-4 left-4 bg-accent text-accent-foreground shadow-sm lg:top-5 lg:left-5">
									-{discount}%
								</Badge>
							) : null}
						</div>
					</div>
				</div>

				<div className="flex min-w-0 flex-col gap-5 lg:sticky lg:top-24 lg:gap-6 lg:self-start">
					<div className="hidden lg:flex">
						<Button
							asChild
							variant="outline"
							size="sm"
							className="h-10 w-fit rounded-full border-border/80 bg-card px-4 text-sm font-semibold text-secondary-foreground hover:bg-secondary hover:text-primary"
						>
							<Link
								to="/productos"
								search={{ category: product.category_id }}
								aria-label={`Ver productos de ${product.category}`}
							>
								<span className="max-w-56 truncate">{product.category}</span>
							</Link>
						</Button>
					</div>

					<section
						className="motion-soft flex flex-col gap-5"
						style={{ animationDelay: "100ms" }}
					>
						<div className="flex flex-col gap-2.5 lg:gap-3">
							<h1 className="font-display text-3xl leading-[1.05] font-semibold tracking-[-0.02em] text-balance sm:text-4xl lg:text-5xl">
								{product.title}
							</h1>
							<p className="text-base leading-relaxed text-muted-foreground lg:text-lg">
								{product.description}
							</p>
						</div>

						<div className="flex flex-wrap items-end gap-x-3 gap-y-1.5">
							{fakePrice !== null && fakePrice > product.price ? (
								<span className="text-base text-muted-foreground line-through lg:text-lg">
									{formatPrice(fakePrice)}
								</span>
							) : null}
							<span className="font-display text-3xl font-semibold tracking-tight text-primary lg:text-4xl">
								{formatPrice(product.price)}
							</span>
							{savings !== null ? (
								<Badge
									variant="secondary"
									className="mb-1 rounded-full px-2.5 py-1 text-xs lg:text-sm"
								>
									Ahorras {formatPrice(savings)}
								</Badge>
							) : null}
						</div>
					</section>

					<ProductPurchasePanel product={product} />

					<section
						aria-label="Nuestra promesa"
						className="motion-soft grid grid-cols-2 gap-2 lg:gap-3"
						style={{ animationDelay: "220ms" }}
					>
						<div className="flex items-center gap-2 rounded-2xl border border-border/70 bg-card/70 px-3 py-2.5 text-xs font-medium text-muted-foreground lg:px-4 lg:py-3 lg:text-sm">
							<ShieldCheck
								className="size-4 shrink-0 text-primary"
								aria-hidden="true"
							/>
							Compra sencilla
						</div>
						<div className="flex items-center gap-2 rounded-2xl border border-border/70 bg-card/70 px-3 py-2.5 text-xs font-medium text-muted-foreground lg:px-4 lg:py-3 lg:text-sm">
							<HeartHandshake
								className="size-4 shrink-0 text-primary"
								aria-hidden="true"
							/>
							Atención cercana
						</div>
					</section>
				</div>
			</div>

			<RelatedProductsCarousel product={product} />

			<section
				aria-labelledby="informacion-compra"
				className="scroll-reveal flex flex-col gap-4 rounded-3xl border border-border/80 bg-card p-5 shadow-sm lg:flex-row lg:items-start lg:gap-8 lg:rounded-[2rem] lg:p-7"
			>
				<div className="flex flex-col gap-1.5 lg:max-w-sm">
					<h2
						id="informacion-compra"
						className="font-display text-2xl font-semibold tracking-tight lg:text-3xl"
					>
						Información de compra y entrega
					</h2>
					<p className="text-sm leading-relaxed text-muted-foreground lg:text-base">
						Los precios de Los Varela se muestran en dólares estadounidenses
						(USD). La compra se coordina por WhatsApp con el resumen de tu
						pedido.
					</p>
				</div>
				<div className="grid flex-1 gap-3 sm:grid-cols-3">
					<div className="rounded-2xl border border-border/70 bg-background/60 p-4">
						<h3 className="font-display text-base font-semibold">
							Envío según tu lugar
						</h3>
						<p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
							Elige el lugar de entrega en el carrito para calcular el costo de
							envío y agrégalo al total.
						</p>
					</div>
					<div className="rounded-2xl border border-border/70 bg-background/60 p-4">
						<h3 className="font-display text-base font-semibold">
							Dirección exacta
						</h3>
						<p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
							Escribe calle, número y referencias para que sepamos dónde
							entregar tu pedido.
						</p>
					</div>
					<div className="rounded-2xl border border-border/70 bg-background/60 p-4">
						<h3 className="font-display text-base font-semibold">
							Pedido por WhatsApp
						</h3>
						<p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
							Agrega productos, guarda tus datos de entrega y continúa por
							WhatsApp para confirmar.
						</p>
					</div>
				</div>
			</section>
		</div>
	);
}

export function ProductDetailSkeleton() {
	return (
		<output
			className="motion-fade flex flex-col gap-5 lg:gap-8"
			aria-label="Cargando producto"
		>
			<div className="flex items-center justify-between gap-3">
				<Skeleton className="h-11 w-28 rounded-full" />
				<Skeleton className="h-11 w-24 rounded-full lg:hidden" />
			</div>
			<div className="grid gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start lg:gap-10 xl:gap-14">
				<div className="flex min-w-0 flex-col gap-5">
					<Skeleton className="h-4 w-56" />
					<Skeleton className="aspect-square w-full rounded-[2rem] lg:rounded-[2.5rem]" />
				</div>
				<div className="flex min-w-0 flex-col gap-5 lg:gap-6">
					<Skeleton className="hidden h-10 w-28 rounded-full lg:block" />
					<div className="flex flex-col gap-2.5">
						<Skeleton className="h-9 w-4/5 lg:h-12" />
						<Skeleton className="h-4 w-full" />
						<Skeleton className="h-4 w-5/6" />
						<Skeleton className="mt-1 h-8 w-36" />
					</div>
					<Skeleton className="h-48 w-full rounded-3xl" />
					<div className="grid grid-cols-2 gap-2 lg:gap-3">
						<Skeleton className="h-11 w-full rounded-2xl" />
						<Skeleton className="h-11 w-full rounded-2xl" />
					</div>
				</div>
			</div>
			<Skeleton className="h-56 w-full rounded-3xl" />
		</output>
	);
}

export function ProductDetailNotFound() {
	return (
		<Empty className="motion-soft mx-auto w-full max-w-3xl rounded-[2rem] border border-dashed border-border bg-card px-6 py-12 md:py-16">
			<EmptyHeader className="gap-3">
				<EmptyMedia variant="icon">
					<PackageSearch aria-hidden="true" />
				</EmptyMedia>
				<h1 className="font-display text-2xl font-medium tracking-tight md:text-3xl">
					Producto no encontrado
				</h1>
				<EmptyDescription className="text-base">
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
		<Empty className="motion-soft mx-auto w-full max-w-3xl rounded-[2rem] border border-dashed border-border bg-card px-6 py-12 md:py-16">
			<EmptyHeader className="gap-3">
				<EmptyMedia variant="icon">
					<TriangleAlert aria-hidden="true" />
				</EmptyMedia>
				<h1 className="font-display text-2xl font-medium tracking-tight md:text-3xl">
					No pudimos cargar el producto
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
					<Link to="/productos">Volver a productos</Link>
				</Button>
			</EmptyContent>
		</Empty>
	);
}
