import {
	type ErrorComponentProps,
	Link,
	useRouter,
} from "@tanstack/react-router";
import { House, RotateCcw, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
} from "#/components/ui/empty";
import { Spinner } from "#/components/ui/spinner";

function formatErrorDetails(error: unknown) {
	if (error instanceof Error) {
		return error.stack || error.message;
	}

	if (typeof error === "string") {
		return error;
	}

	if (error === null || error === undefined) {
		return null;
	}

	try {
		return JSON.stringify(error, null, 2);
	} catch {
		return String(error);
	}
}

export function ErrorPage({ error }: ErrorComponentProps) {
	const router = useRouter();
	const [isRetrying, setIsRetrying] = useState(false);
	const errorDetails = import.meta.env.DEV ? formatErrorDetails(error) : null;

	const handleRetry = async () => {
		if (isRetrying) return;

		setIsRetrying(true);
		try {
			await router.invalidate();
		} catch {
			// The route boundary renders this page again if the retry fails.
		} finally {
			setIsRetrying(false);
		}
	};

	return (
		<div className="page-enter mx-auto flex w-full max-w-3xl flex-col gap-5 lg:gap-7">
			<section className="motion-soft relative isolate w-full overflow-hidden rounded-[2rem] border border-border/80 bg-card shadow-xl shadow-destructive/10 lg:rounded-[2.5rem]">
				<div
					aria-hidden="true"
					className="landing-atmosphere pointer-events-none absolute inset-0 opacity-70"
				/>
				<div
					aria-hidden="true"
					className="pointer-events-none absolute -top-20 -left-16 size-56 rounded-full bg-destructive/10 blur-3xl lg:size-64"
				/>
				<div
					aria-hidden="true"
					className="pointer-events-none absolute -right-16 -bottom-24 size-56 rounded-full bg-accent/15 blur-3xl lg:size-64"
				/>

				<Empty className="relative gap-5 border-0 px-5 py-10 md:px-10 md:py-14 lg:gap-6 lg:px-12 lg:py-16">
					<EmptyHeader className="max-w-md gap-3 lg:max-w-lg lg:gap-4">
						<EmptyMedia
							variant="icon"
							className="size-14 rounded-2xl bg-destructive/10 text-destructive shadow-sm ring-1 ring-destructive/15 lg:size-16"
						>
							<TriangleAlert className="size-7 lg:size-8" aria-hidden="true" />
						</EmptyMedia>
						<Badge
							variant="secondary"
							className="h-7 rounded-full bg-destructive/10 px-3 text-xs font-semibold text-destructive lg:h-8 lg:px-3.5 lg:text-sm"
						>
							Algo salió mal
						</Badge>
						<h1 className="font-display text-3xl leading-tight font-semibold tracking-[-0.02em] text-balance sm:text-4xl lg:text-5xl">
							No pudimos cargar esta página
						</h1>
						<EmptyDescription className="text-base leading-relaxed lg:text-lg">
							Ocurrió un problema inesperado mientras mostrábamos esta sección.
							Puedes intentarlo de nuevo o volver al inicio.
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent className="max-w-sm gap-2.5 lg:max-w-md">
						<Button
							type="button"
							className="h-12 w-full rounded-full text-base shadow-lg shadow-primary/15 active:scale-[0.98]"
							onClick={() => void handleRetry()}
							disabled={isRetrying}
						>
							{isRetrying ? (
								<>
									<Spinner data-icon="inline-start" aria-hidden="true" />
									Reintentando...
								</>
							) : (
								<>
									<RotateCcw data-icon="inline-start" aria-hidden="true" />
									Reintentar
								</>
							)}
						</Button>
						<Button
							asChild
							variant="outline"
							className="h-12 w-full rounded-full border-primary/20 bg-card/80 text-base active:scale-[0.98]"
						>
							<Link to="/">
								<House data-icon="inline-start" aria-hidden="true" />
								Volver al inicio
							</Link>
						</Button>
					</EmptyContent>
				</Empty>
			</section>

			{errorDetails ? (
				<details
					className="motion-fade w-full rounded-2xl border border-border/80 bg-muted/50 px-4 py-3 text-xs text-muted-foreground lg:px-5 lg:py-4"
					style={{ animationDelay: "120ms" }}
				>
					<summary className="inline-flex min-h-7 cursor-pointer items-center rounded-sm font-semibold text-foreground/80 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
						Detalles técnicos (solo desarrollo)
					</summary>
					<pre className="mt-2 max-h-64 overflow-auto font-mono text-[11px] leading-relaxed break-words whitespace-pre-wrap">
						{errorDetails}
					</pre>
				</details>
			) : null}
		</div>
	);
}
