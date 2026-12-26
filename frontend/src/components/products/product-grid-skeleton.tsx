import { Skeleton } from "#/components/ui/skeleton";

const skeletonItems = [
	"skeleton-1",
	"skeleton-2",
	"skeleton-3",
	"skeleton-4",
	"skeleton-5",
	"skeleton-6",
	"skeleton-7",
	"skeleton-8",
] as const;

export function ProductGridSkeleton() {
	return (
		<output
			className="motion-fade grid grid-cols-2 gap-3 md:grid-cols-3 lg:gap-4 xl:grid-cols-4"
			aria-label="Cargando productos"
		>
			{skeletonItems.map((item) => (
				<div
					key={item}
					className="overflow-hidden rounded-2xl border border-border/80 bg-card"
				>
					<Skeleton className="aspect-square w-full rounded-none" />
					<div className="flex flex-col gap-2 p-3">
						<Skeleton className="h-3 w-1/3" />
						<Skeleton className="h-4 w-full" />
						<Skeleton className="h-4 w-2/3" />
						<Skeleton className="mt-1 h-5 w-1/2" />
					</div>
				</div>
			))}
		</output>
	);
}
