import { TanStackDevtools } from "@tanstack/react-devtools";
import { HeadContent, Scripts } from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { BackToTopButton } from "#/components/back-to-top-button";
import { MobileBottomNav } from "#/components/mobile-bottom-nav";
import { SiteFooter } from "#/components/site-footer";
import { SiteHeader } from "#/components/site-header";
import TanStackQueryDevtools from "../integrations/tanstack-query/devtools";
import ZustandDevtools from "../integrations/zustand/devtools";

export function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html suppressHydrationWarning lang="es-MX">
      <head>
        <HeadContent />
      </head>
      <body>
        <a
          href="#contenido-principal"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground focus:shadow-lg focus:ring-[3px] focus:ring-ring/50 focus:outline-none"
        >
          Saltar al contenido
        </a>
        <div className="flex min-h-dvh flex-col">
          <SiteHeader />
          <main
            id="contenido-principal"
            tabIndex={-1}
            className="mx-auto w-full max-w-lg flex-1 px-4 pt-5 pb-[calc(7rem+env(safe-area-inset-bottom))] focus:outline-none md:max-w-7xl md:px-6 md:pt-8 md:pb-16 lg:px-8 lg:pt-10 lg:pb-20"
          >
            {children}
          </main>
          <SiteFooter />
          <MobileBottomNav />
          <BackToTopButton />
        </div>
        <TanStackDevtools
          config={{
            position: "top-right",
          }}
          plugins={[
            {
              name: "Tanstack Router",
              render: <TanStackRouterDevtoolsPanel />,
            },
            TanStackQueryDevtools,
            ZustandDevtools,
          ]}
        />
        <Scripts />
      </body>
    </html>
  );
}
