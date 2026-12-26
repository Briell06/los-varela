import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { CategoryCard } from "#/components/categories/category-card";
import { Skeleton } from "#/components/ui/skeleton";
import { useCategories } from "#/lib/api/categories";

const PREVIEW_COUNT = 6;

const skeletonItems = [
  "preview-category-1",
  "preview-category-2",
  "preview-category-3",
  "preview-category-4",
  "preview-category-5",
  "preview-category-6",
] as const;

function CategoryPreviewSkeleton() {
  return (
    <output aria-label="Cargando categorías" className="grid grid-cols-3 gap-4 xl:grid-cols-6">
      {skeletonItems.map((item) => (
        <Skeleton key={item} className="aspect-[4/3] w-full rounded-2xl" />
      ))}
    </output>
  );
}

export function HomeCategoryPreview() {
  const { data, isPending, isError } = useCategories();
  const categories = data?.slice(0, PREVIEW_COUNT) ?? [];

  if (isError && categories.length === 0) {
    return null;
  }

  if (!isPending && categories.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="categorias-vista-previa"
      className="motion-soft hidden flex-col gap-5 md:flex"
    >
      <div className="flex items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h2
            id="categorias-vista-previa"
            className="font-display text-3xl font-semibold tracking-tight lg:text-4xl"
          >
            Compra por categoría
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground lg:text-base">
            Una mirada rápida a las categorías de la tienda.
          </p>
        </div>
        <Link
          to="/categorias"
          className="group inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-primary transition-colors hover:bg-secondary/70 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          Ver todas las categorías
          <ArrowRight
            className="size-4 transition-transform duration-300 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </Link>
      </div>

      {isPending ? (
        <CategoryPreviewSkeleton />
      ) : (
        <ul className="grid grid-cols-3 gap-4 xl:grid-cols-6">
          {categories.map((category, index) => (
            <CategoryCard key={category.id} category={category} index={index} eager={false} />
          ))}
        </ul>
      )}
    </section>
  );
}
