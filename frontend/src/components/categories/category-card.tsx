import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import type { Category } from "#/lib/api/schemas";

interface CategoryCardProps {
  category: Category;
  index: number;
  eager?: boolean;
}

export function CategoryCard({ category, index, eager = true }: CategoryCardProps) {
  return (
    <li className="motion-card h-full" style={{ animationDelay: `${Math.min(index, 7) * 45}ms` }}>
      <Link
        to="/productos"
        search={{ category: category.id }}
        preload="intent"
        aria-label={`Ver productos de ${category.title}`}
        className="group relative block h-full overflow-hidden rounded-2xl border border-border/80 bg-muted shadow-sm transition-[transform,box-shadow,border-color] duration-300 hover:border-primary/30 hover:shadow-lg motion-safe:hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={category.image}
            alt={`Categoría ${category.title}`}
            width={600}
            height={450}
            loading={eager && index < 2 ? "eager" : "lazy"}
            fetchPriority={eager && index === 0 ? "high" : undefined}
            decoding="async"
            className="size-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.03]"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-primary/95 via-primary/35 to-transparent"
            aria-hidden="true"
          />
        </div>

        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3.5">
          <span className="font-display text-base leading-tight font-semibold text-balance text-primary-foreground sm:text-lg">
            {category.title}
          </span>
          <span
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-foreground/15 text-primary-foreground backdrop-blur-sm"
            aria-hidden="true"
          >
            <ArrowUpRight className="size-4" />
          </span>
        </div>
      </Link>
    </li>
  );
}
