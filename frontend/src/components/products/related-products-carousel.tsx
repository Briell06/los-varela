import { useInfiniteQuery } from "@tanstack/react-query";
import { useHydrated } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ProductCard } from "#/components/products/product-card";
import { Button } from "#/components/ui/button";
import { Skeleton } from "#/components/ui/skeleton";
import { productsInfiniteQueryOptions } from "#/lib/api/products";
import type { Product } from "#/lib/api/schemas";

const RELATED_LIMIT = 8;

interface RelatedProductsCarouselProps {
	product: Product;
}

export function RelatedProductsCarousel({
	product,
}: RelatedProductsCarouselProps) {
	const hydrated = useHydrated();
	const { data, isError } = useInfiniteQuery({
		...productsInfiniteQueryOptions({ search: product.category }),
		enabled: hydrated,
	});

	const relatedProducts =
		data?.pages[0]?.results
			.filter((item) => item.id !== product.id)
			.slice(0, RELATED_LIMIT) ?? [];

	const scrollRef = useRef<HTMLDivElement>(null);
	const [scrollState, setScrollState] = useState({
		canScrollLeft: false,
		canScrollRight: false,
	});

	const updateScrollState = useCallback(() => {
		const element = scrollRef.current;
		if (!element) return;

		const maxScrollLeft = element.scrollWidth - element.clientWidth;
		const canScrollLeft = element.scrollLeft > 4;
		const canScrollRight = maxScrollLeft - element.scrollLeft > 4;

		setScrollState((previous) =>
			previous.canScrollLeft === canScrollLeft &&
			previous.canScrollRight === canScrollRight
				? previous
				: { canScrollLeft, canScrollRight },
		);
	}, []);

	useEffect(() => {
		const element = scrollRef.current;
		if (!element || relatedProducts.length === 0) return;

		updateScrollState();
		element.addEventListener("scroll", updateScrollState, { passive: true });

		const resizeObserver = new ResizeObserver(updateScrollState);
		resizeObserver.observe(element);
		const content = element.firstElementChild;
		if (content) {
			resizeObserver.observe(content);
		}

		return () => {
			element.removeEventListener("scroll", updateScrollState);
			resizeObserver.disconnect();
		};
	}, [updateScrollState, relatedProducts.length]);

	const scrollByCard = useCallback((direction: -1 | 1) => {
		const element = scrollRef.current;
		if (!element) return;

		const firstCard = element.querySelector("li");
		const list = firstCard?.parentElement;
		const computedGap = list
			? Number.parseFloat(getComputedStyle(list).columnGap)
			: Number.NaN;
		const gap = Number.isFinite(computedGap) ? computedGap : 12;
		const amount = firstCard
			? firstCard.getBoundingClientRect().width + gap
			: element.clientWidth * 0.8;
		const prefersReducedMotion = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;

		element.scrollBy({
			left: direction * amount,
			behavior: prefersReducedMotion ? "auto" : "smooth",
		});
	}, []);

	if (isError) return null;

	if (!hydrated || !data) {
		return (
			<section
				aria-label="Productos relacionados"
				className="flex flex-col gap-3"
			>
				<div className="flex flex-col gap-1">
					<h2 className="font-display text-2xl font-semibold tracking-tight lg:text-3xl">
						También te puede gustar
					</h2>
					<p className="text-sm text-muted-foreground lg:text-base">
						Más opciones de {product.category}.
					</p>
				</div>
				<output
					className="motion-fade flex gap-3 overflow-hidden lg:gap-4"
					aria-label="Cargando productos relacionados"
				>
					{["related-1", "related-2", "related-3"].map((item) => (
						<div
							key={item}
							className="w-40 shrink-0 sm:w-44 lg:w-[17rem] xl:w-[17.5rem]"
						>
							<Skeleton className="aspect-square w-full rounded-2xl" />
							<div className="flex flex-col gap-2 pt-2">
								<Skeleton className="h-3 w-1/3" />
								<Skeleton className="h-4 w-4/5" />
								<Skeleton className="h-4 w-1/2" />
							</div>
						</div>
					))}
				</output>
			</section>
		);
	}

	if (relatedProducts.length === 0) return null;

	return (
		<section
			aria-labelledby="productos-relacionados"
			className="motion-soft flex flex-col gap-3 pt-1 lg:gap-4 lg:pt-2"
			style={{ animationDelay: "260ms" }}
		>
			<div className="flex items-end justify-between gap-3">
				<div className="flex min-w-0 flex-col gap-1">
					<h2
						id="productos-relacionados"
						className="font-display text-2xl font-semibold tracking-tight lg:text-3xl"
					>
						También te puede gustar
					</h2>
					<p className="text-sm text-muted-foreground lg:text-base">
						Más opciones de {product.category}.
					</p>
				</div>
				<div className="flex shrink-0 items-center gap-1.5">
					<Button
						type="button"
						variant="outline"
						size="icon"
						className="size-11 rounded-full border-border/80 bg-card text-secondary-foreground hover:bg-secondary hover:text-primary disabled:opacity-40"
						aria-label="Ver productos anteriores"
						disabled={!scrollState.canScrollLeft}
						onClick={() => scrollByCard(-1)}
					>
						<ChevronLeft data-icon="inline-start" aria-hidden="true" />
					</Button>
					<Button
						type="button"
						variant="outline"
						size="icon"
						className="size-11 rounded-full border-border/80 bg-card text-secondary-foreground hover:bg-secondary hover:text-primary disabled:opacity-40"
						aria-label="Ver más productos relacionados"
						disabled={!scrollState.canScrollRight}
						onClick={() => scrollByCard(1)}
					>
						<ChevronRight data-icon="inline-start" aria-hidden="true" />
					</Button>
				</div>
			</div>

			<div
				ref={scrollRef}
				className="no-scrollbar -mx-4 overflow-x-auto px-4 pb-1 lg:-mx-1 lg:px-1"
			>
				<ul className="flex w-max snap-x snap-mandatory gap-3 lg:gap-4">
					{relatedProducts.map((relatedProduct, index) => (
						<ProductCard
							key={relatedProduct.id}
							product={relatedProduct}
							index={index}
							eager={false}
							className="w-40 shrink-0 snap-start sm:w-44 lg:w-[17rem] xl:w-[17.5rem]"
						/>
					))}
				</ul>
			</div>
		</section>
	);
}
