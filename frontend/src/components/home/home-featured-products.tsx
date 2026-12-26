import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "#/components/products/product-card";
import { Skeleton } from "#/components/ui/skeleton";
import { useInfiniteProducts } from "#/lib/api/products";

const FEATURED_COUNT = 4;

const skeletonItems = [
  "featured-product-1",
  "featured-product-2",
  "featured-product-3",
  "featured-product-4",
] as const;

function FeaturedProductsSkeleton() {
  return (
    <output
      aria-label="Cargando productos destacados"
      className="grid grid-cols-2 gap-4 lg:grid-cols-4"
    >
      {skeletonItems.map((item) => (
        <div key={item} className="overflow-hidden rounded-2xl border border-border/80 bg-card">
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

export function HomeFeaturedProducts() {
  const { data, isPending, isError } = useInfiniteProducts();
  const products = data?.pages[0]?.results.slice(0, FEATURED_COUNT) ?? [];

  if (isError && products.length === 0) {
    return null;
  }

  if (!isPending && products.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="productos-destacados"
      className="motion-soft hidden flex-col gap-5 md:flex"
    >
      <div className="flex items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h2
            id="productos-destacados"
            className="font-display text-3xl font-semibold tracking-tight lg:text-4xl"
          >
            Selección destacada
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground lg:text-base">
            Algunos productos del catálogo para empezar a explorar.
          </p>
        </div>
        <Link
          to="/productos"
          className="group inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-primary transition-colors hover:bg-secondary/70 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          Ver todo el catálogo
          <ArrowRight
            className="size-4 transition-transform duration-300 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </Link>
      </div>

      {isPending ? (
        <FeaturedProductsSkeleton />
      ) : (
        <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {products.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} eager={false} />
          ))}
        </ul>
      )}
    </section>
  );
}
