import { Link } from "@tanstack/react-router";
import { ArrowRight, House, MapPinOff } from "lucide-react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
} from "#/components/ui/empty";

export function NotFoundPage() {
  return (
    <div className="page-enter flex flex-col gap-5">
      <section className="motion-soft relative isolate overflow-hidden rounded-[2rem] border border-border/80 bg-card shadow-xl shadow-primary/10">
        <div
          aria-hidden="true"
          className="landing-atmosphere pointer-events-none absolute inset-0 opacity-80"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-5 -right-2 font-display text-8xl leading-none font-semibold tracking-[-0.08em] text-primary/5 select-none sm:-top-8 sm:text-9xl"
        >
          404
        </span>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 size-56 rounded-full bg-accent/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 size-56 rounded-full bg-primary/10 blur-3xl"
        />

        <Empty className="relative gap-5 border-0 px-5 py-10 md:px-10 md:py-14">
          <EmptyHeader className="max-w-md gap-3">
            <EmptyMedia
              variant="icon"
              className="size-14 rounded-2xl bg-secondary text-primary shadow-sm ring-1 ring-primary/10"
            >
              <MapPinOff className="size-7" aria-hidden="true" />
            </EmptyMedia>
            <Badge variant="secondary" className="h-7 rounded-full px-3 text-xs font-semibold">
              Error 404
            </Badge>
            <h1 className="font-display text-3xl leading-tight font-semibold tracking-[-0.02em] text-balance sm:text-4xl">
              Esta página se nos perdió
            </h1>
            <EmptyDescription className="text-base leading-relaxed">
              No encontramos la dirección que buscas. Puede que el enlace haya cambiado o que la
              página ya no exista.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="max-w-sm gap-2.5">
            <Button
              asChild
              className="h-12 w-full rounded-full text-base shadow-lg shadow-primary/15 active:scale-[0.98]"
            >
              <Link to="/">
                <House data-icon="inline-start" aria-hidden="true" />
                Volver al inicio
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="group h-12 w-full rounded-full border-primary/20 bg-card/80 text-base active:scale-[0.98]"
            >
              <Link to="/productos">
                Explorar productos
                <ArrowRight
                  data-icon="inline-end"
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>
            </Button>
          </EmptyContent>
        </Empty>
      </section>

      <p
        className="motion-fade px-2 text-center text-xs leading-relaxed text-muted-foreground"
        style={{ animationDelay: "120ms" }}
      >
        Si escribiste la dirección manualmente, revisa que no tenga errores.
      </p>
    </div>
  );
}
