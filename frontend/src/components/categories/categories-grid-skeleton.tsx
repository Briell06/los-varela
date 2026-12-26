import { Skeleton } from "#/components/ui/skeleton";

const skeletonItems = [
	"category-skeleton-1",
	"category-skeleton-2",
	"category-skeleton-3",
	"category-skeleton-4",
	"category-skeleton-5",
	"category-skeleton-6",
	"category-skeleton-7",
	"category-skeleton-8",
	"category-skeleton-9",
	"category-skeleton-10",
] as const;

export function CategoriesGridSkeleton() {
	return (
		<output
			className="motion-fade grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-3 xl:grid-cols-5"
			aria-label="Cargando categorías"
		>
			{skeletonItems.map((item) => (
				<Skeleton key={item} className="aspect-[4/3] w-full rounded-2xl" />
			))}
		</output>
	);
}
