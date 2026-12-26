import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "#/components/pages/home-page";
import { categoriesQueryOptions } from "#/lib/api/categories";
import { productsInfiniteQueryOptions } from "#/lib/api/products";
import { buildSeoMeta, DEFAULT_OG_IMAGE_ALT } from "#/lib/seo";

const title = "Los Varela | Productos para tu hogar y rutina";
const description =
  "Compra en línea productos prácticos y duraderos para tu hogar y tu rutina. Explora alimentos, aseo, bebidas y más en Los Varela.";

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    await Promise.allSettled([
      context.queryClient.infiniteQuery(productsInfiniteQueryOptions()),
      context.queryClient.query(categoriesQueryOptions()),
    ]);
  },
  head: () => {
    const seo = buildSeoMeta({
      title,
      description,
      path: "/",
      imageAlt: DEFAULT_OG_IMAGE_ALT,
      imageWidth: 1024,
      imageHeight: 1024,
    });

    return {
      meta: seo.meta,
      links: [
        ...seo.links,
        {
          rel: "preload",
          as: "image",
          href: "/hero-image.jpg",
          fetchPriority: "high",
        },
      ],
    };
  },
  component: HomePage,
});
