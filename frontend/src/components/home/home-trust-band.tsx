import { CircleDollarSign, type LucideIcon, MapPin, MessageCircle } from "lucide-react";
import { Badge } from "#/components/ui/badge";
import { Separator } from "#/components/ui/separator";
import { DELIVERY_LOCATIONS } from "#/lib/delivery-locations";
import { formatPrice } from "#/lib/format";

interface TrustItem {
  icon: LucideIcon;
  title: string;
  description: string;
  detail?: string;
}

const deliveryFees = DELIVERY_LOCATIONS.map((location) => location.price);
const minimumDeliveryFee = Math.min(...deliveryFees);
const maximumDeliveryFee = Math.max(...deliveryFees);

const trustItems: TrustItem[] = [
  {
    icon: MessageCircle,
    title: "Compra coordinada por WhatsApp",
    description:
      "Agrega tus productos al carrito y continúa el pedido por WhatsApp con el resumen listo para confirmar.",
  },
  {
    icon: MapPin,
    title: "Envío según tu dirección",
    description: `Elige entre ${DELIVERY_LOCATIONS.length} direcciones de entrega; el costo se agrega al resumen del pedido.`,
    detail: `De ${formatPrice(minimumDeliveryFee)} a ${formatPrice(maximumDeliveryFee)} según la dirección.`,
  },
  {
    icon: CircleDollarSign,
    title: "Precios claros en dólares",
    description: "Los precios del catálogo se muestran en dólares estadounidenses (USD).",
  },
];

export function HomeTrustBand() {
  return (
    <section aria-labelledby="compra-sencilla" className="hidden md:block">
      <div className="motion-soft rounded-[2rem] border border-border/80 bg-card p-6 shadow-sm lg:p-8">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
          <div className="flex flex-col gap-2">
            <Badge variant="secondary" className="w-fit rounded-full">
              Compra sencilla
            </Badge>
            <h2
              id="compra-sencilla"
              className="max-w-xl font-display text-3xl font-semibold tracking-tight text-balance lg:text-4xl"
            >
              Todo claro antes de confirmar tu pedido.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground lg:shrink-0">
            La información esencial de cómo se coordina tu compra, sin vueltas.
          </p>
        </div>

        <Separator className="my-6" />

        <ul className="grid gap-6 md:grid-cols-3 lg:gap-8">
          {trustItems.map((item) => {
            const Icon = item.icon;

            return (
              <li key={item.title} className="flex flex-col gap-2.5">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-secondary text-primary">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="font-display text-xl leading-tight font-semibold tracking-tight">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                {item.detail ? (
                  <p className="text-xs leading-relaxed font-semibold text-primary">
                    {item.detail}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
