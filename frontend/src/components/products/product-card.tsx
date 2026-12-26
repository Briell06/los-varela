import { Link } from "@tanstack/react-router";
import { Check, Plus } from "lucide-react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import type { Product } from "#/lib/api/schemas";
import { useCartStore } from "#/lib/cart-store";
import { formatPrice } from "#/lib/format";
import { useAddToCartFeedback } from "#/lib/use-add-to-cart-feedback";
import { cn } from "#/lib/utils";

interface ProductCardProps {
  product: Product;
  index: number;
  className?: string;
  eager?: boolean;
}

export function ProductCard({ product, index, className, eager = true }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);
  const { isAdded, feedbackKey, triggerFeedback } = useAddToCartFeedback();
  const fakePrice = product.fake_price;
  const discount =
    fakePrice !== null && fakePrice > product.price && fakePrice > 0
      ? Math.round((1 - product.price / fakePrice) * 100)
      : null;

  return (
    <li
      className={cn("motion-card", className)}
      style={{ animationDelay: `${Math.min(index, 7) * 40}ms` }}
    >
      <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md">
        <div className="relative aspect-square overflow-hidden bg-muted">
          <Link
            to="/productos/$productId"
            params={{ productId: product.id }}
            preload="intent"
            className="block size-full rounded-sm focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ring/50"
          >
            <img
              src={product.image}
              alt={product.title}
              width={600}
              height={600}
              loading={eager && index < 4 ? "eager" : "lazy"}
              fetchPriority={eager && index < 2 ? "high" : undefined}
              decoding="async"
              className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            />
          </Link>
          {discount !== null ? (
            <Badge className="absolute top-2 left-2 bg-accent text-accent-foreground shadow-sm">
              -{discount}%
            </Badge>
          ) : null}
          <Button
            type="button"
            size="icon"
            className={cn(
              "cart-add-button absolute right-2 bottom-2 size-11 rounded-full border-2 border-card shadow-lg shadow-primary/25 transition-transform active:scale-95",
              isAdded && "is-added",
            )}
            aria-label={`Agregar ${product.title} al carrito`}
            onClick={() => {
              addItem({
                productId: product.id,
                slug: product.slug,
                title: product.title,
                price: product.price,
                image: product.image,
              });
              triggerFeedback();
            }}
          >
            {isAdded ? (
              <Check
                key={feedbackKey}
                data-icon="inline-start"
                aria-hidden="true"
                className="cart-add-icon"
              />
            ) : (
              <Plus data-icon="inline-start" aria-hidden="true" />
            )}
            {isAdded ? (
              <span key={`ring-${feedbackKey}`} aria-hidden="true" className="cart-add-ring" />
            ) : null}
          </Button>
          {isAdded ? (
            <output key={`status-${feedbackKey}`} aria-live="polite" className="sr-only">
              Producto agregado al carrito.
            </output>
          ) : null}
        </div>
        <div className="flex flex-1 flex-col gap-1.5 p-3">
          <p className="truncate text-xs font-medium text-muted-foreground">{product.category}</p>
          <Link
            to="/productos/$productId"
            params={{ productId: product.id }}
            preload="intent"
            className="rounded-sm focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <h3 className="line-clamp-2 min-h-10 font-display text-base leading-tight font-semibold tracking-tight text-foreground group-hover:text-primary">
              {product.title}
            </h3>
          </Link>
          <div className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-1">
            {fakePrice !== null && fakePrice > product.price ? (
              <span className="text-xs text-muted-foreground line-through">
                {formatPrice(fakePrice)}
              </span>
            ) : null}
            <span className="text-base font-bold tracking-tight text-primary">
              {formatPrice(product.price)}
            </span>
          </div>
        </div>
      </article>
    </li>
  );
}
