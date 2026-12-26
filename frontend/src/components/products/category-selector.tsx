import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { buttonVariants } from "#/components/ui/button";
import type { Category } from "#/lib/api/schemas";
import { cn } from "#/lib/utils";

interface CategorySelectorProps {
	categories: Category[];
	selectedCategory?: string;
}

function chipClassName(isActive: boolean) {
	return cn(
		buttonVariants({
			variant: isActive ? "default" : "outline",
			size: "sm",
		}),
		"h-11 shrink-0 rounded-full px-4 text-sm font-semibold lg:h-10 lg:w-full lg:justify-center lg:rounded-xl lg:px-2.5",
		isActive
			? "shadow-md shadow-primary/20 lg:shadow-none"
			: "border-border/80 bg-card text-secondary-foreground hover:bg-secondary hover:text-primary",
	);
}

export function CategorySelector({
	categories,
	selectedCategory,
}: CategorySelectorProps) {
	const scrollRef = useRef<HTMLElement>(null);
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
		if (!element) return;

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
	}, [updateScrollState]);

	return (
		<div className="relative -mx-3 lg:mx-0">
			<nav
				ref={scrollRef}
				aria-label="Filtrar por categoría"
				className="no-scrollbar overflow-x-auto px-3 pb-1 lg:overflow-visible lg:px-0 lg:pb-0"
			>
				<ul className="flex w-max items-center gap-2 lg:grid lg:w-full lg:grid-cols-2 lg:gap-1.5">
					<li className="lg:col-span-2">
						<Link
							to="/productos"
							search={(prev) => ({ ...prev, category: undefined })}
							activeOptions={{ exact: true }}
							aria-current={!selectedCategory ? "page" : undefined}
							className={chipClassName(!selectedCategory)}
						>
							Todas
						</Link>
					</li>
					{categories.map((category) => {
						const isActive = selectedCategory === category.id;

						return (
							<li key={category.id}>
								<Link
									to="/productos"
									search={(prev) => ({ ...prev, category: category.id })}
									activeOptions={{ exact: true }}
									aria-current={isActive ? "page" : undefined}
									className={chipClassName(isActive)}
								>
									{category.title}
								</Link>
							</li>
						);
					})}
				</ul>
			</nav>

			<div
				aria-hidden="true"
				className={cn(
					"pointer-events-none absolute inset-y-0 left-0 flex w-10 items-center bg-gradient-to-r from-card via-card/85 to-transparent pl-1 text-primary/60 transition-opacity duration-200 lg:hidden",
					scrollState.canScrollLeft ? "opacity-100" : "opacity-0",
				)}
			>
				<ChevronLeft className="size-4" />
			</div>
			<div
				aria-hidden="true"
				className={cn(
					"pointer-events-none absolute inset-y-0 right-0 flex w-10 items-center justify-end bg-gradient-to-l from-card via-card/85 to-transparent pr-1 text-primary/60 transition-opacity duration-200 lg:hidden",
					scrollState.canScrollRight ? "opacity-100" : "opacity-0",
				)}
			>
				<ChevronRight className="size-4" />
			</div>
		</div>
	);
}
