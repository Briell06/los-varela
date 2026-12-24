import { TanStackDevtools } from "@tanstack/react-devtools";
import { HeadContent, Scripts } from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { BackToTopButton } from "#/components/back-to-top-button";
import { MobileBottomNav } from "#/components/mobile-bottom-nav";
import TanStackQueryDevtools from "../integrations/tanstack-query/devtools";

export function RootDocument({ children }: { children: React.ReactNode }) {
	return (
		<html lang="es-MX">
			<head>
				<HeadContent />
			</head>
			<body>
				<div className="flex min-h-dvh flex-col">
					<main className="mx-auto w-full max-w-lg flex-1 px-4 pt-5 pb-[calc(7rem+env(safe-area-inset-bottom))] md:max-w-3xl md:px-6 md:pt-8 md:pb-12">
						{children}
					</main>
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
					]}
				/>
				<Scripts />
			</body>
		</html>
	);
}
