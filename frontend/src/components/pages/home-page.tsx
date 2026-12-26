import { Link } from "@tanstack/react-router";
import {
	ArrowRight,
	HeartHandshake,
	LayoutGrid,
	ShieldCheck,
	ShoppingBag,
	Sparkles,
} from "lucide-react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";

const values = [
	{ label: "Selección cuidada", icon: Sparkles },
	{ label: "Compra sencilla", icon: ShieldCheck },
	{ label: "Atención cercana", icon: HeartHandshake },
] as const;

export function HomePage() {
	return (
		<div className="landing-atmosphere page-enter relative isolate flex flex-col gap-8">
			<header className="motion-rise flex items-center justify-between gap-3 md:hidden">
				<Link
					to="/"
					aria-label="Los Varela, inicio"
					className="flex items-center gap-2.5 rounded-full focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
				>
					<img
						src="/logo.jpg"
						alt=""
						width={40}
						height={40}
						className="size-10 rounded-full object-cover ring-1 ring-primary/20"
					/>
					<span className="font-display text-xl font-semibold tracking-tight">
						Los Varela
					</span>
				</Link>
				<Badge variant="secondary" className="h-7 rounded-full px-3 text-xs">
					Tienda en línea
				</Badge>
			</header>

			<section className="flex flex-col gap-6 pt-1">
				<div className="flex flex-col gap-4">
					<h1
						className="motion-rise font-display text-[2.75rem] leading-[0.98] font-semibold tracking-[-0.03em] text-balance sm:text-6xl"
						style={{ animationDelay: "80ms" }}
					>
						Lo esencial para tu día, elegido con calma.
					</h1>
					<p
						className="motion-rise max-w-md text-base leading-relaxed text-muted-foreground"
						style={{ animationDelay: "160ms" }}
					>
						Productos prácticos y duraderos para tu hogar y tu rutina, reunidos
						en una tienda sencilla de recorrer.
					</p>
				</div>
				<div
					className="motion-rise flex flex-col gap-3 sm:flex-row"
					style={{ animationDelay: "240ms" }}
				>
					<Button
						asChild
						size="lg"
						className="group h-12 w-full rounded-full text-base shadow-lg shadow-primary/20 active:scale-[0.98] sm:w-auto"
					>
						<Link to="/productos">
							Explorar productos
							<ArrowRight
								data-icon="inline-end"
								className="transition-transform duration-300 group-hover:translate-x-1"
							/>
						</Link>
					</Button>
					<Button
						asChild
						variant="outline"
						size="lg"
						className="h-12 w-full rounded-full border-primary/20 bg-card/70 text-base active:scale-[0.98] sm:w-auto"
					>
						<Link to="/categorias">Ver categorías</Link>
					</Button>
				</div>
			</section>

			<figure
				className="motion-media relative overflow-hidden rounded-[2rem] border border-border/80 bg-muted shadow-2xl shadow-primary/20"
				style={{ animationDelay: "180ms" }}
			>
				<div className="relative aspect-[4/5] overflow-hidden sm:aspect-[5/4]">
					<img
						src="/hero-image.jpg"
						alt="Pasillo de tienda con el letrero de bienvenida y el logotipo de Los Varela"
						width={1024}
						height={1024}
						fetchPriority="high"
						decoding="async"
						className="motion-drift size-full object-cover"
					/>
					<div
						className="pointer-events-none absolute inset-0 bg-gradient-to-t from-foreground/70 via-foreground/5 to-transparent"
						aria-hidden="true"
					/>
				</div>
				<figcaption className="absolute inset-x-4 bottom-4 flex items-center gap-3 rounded-2xl border border-border/70 bg-card/90 p-3 text-card-foreground shadow-lg backdrop-blur-md">
					<span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
						<Sparkles className="size-4" aria-hidden="true" />
					</span>
					<span className="min-w-0">
						<span className="block font-display text-sm font-semibold">
							Bienvenido a Los Varela
						</span>
						<span className="block text-xs text-muted-foreground">
							Lo que sí usas, siempre a mano.
						</span>
					</span>
				</figcaption>
			</figure>

			<section
				aria-label="Lo que nos distingue"
				className="scroll-reveal grid grid-cols-3 gap-2 rounded-2xl border border-border/80 bg-card/85 p-3 shadow-sm backdrop-blur-sm"
			>
				{values.map((value, index) => {
					const Icon = value.icon;

					return (
						<div
							key={value.label}
							className="motion-card flex flex-col items-center gap-2 text-center"
							style={{ animationDelay: `${index * 60}ms` }}
						>
							<span className="flex size-9 items-center justify-center rounded-full bg-secondary text-primary">
								<Icon className="size-4" aria-hidden="true" />
							</span>
							<span className="text-xs leading-snug font-semibold text-secondary-foreground">
								{value.label}
							</span>
						</div>
					);
				})}
			</section>

			<section
				aria-labelledby="explora-tienda"
				className="scroll-reveal flex flex-col gap-4"
			>
				<div className="flex flex-col gap-1.5">
					<h2
						id="explora-tienda"
						className="font-display text-3xl font-semibold tracking-tight"
					>
						Encuentra lo tuyo
					</h2>
					<p className="text-sm leading-relaxed text-muted-foreground">
						Dos caminos para llegar a lo que necesitas hoy.
					</p>
				</div>
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
					<Link
						to="/productos"
						className="group rounded-2xl focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
					>
						<Card className="h-full gap-0 overflow-hidden border-border/80 bg-secondary py-0 shadow-sm transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-primary/30 group-hover:shadow-md">
							<CardHeader className="gap-2 p-5">
								<span className="flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
									<ShoppingBag className="size-5" aria-hidden="true" />
								</span>
								<CardTitle className="font-display text-2xl font-semibold">
									Productos
								</CardTitle>
								<CardDescription className="text-sm leading-relaxed text-secondary-foreground/75">
									Recorre el catálogo completo y encuentra algo para ti.
								</CardDescription>
							</CardHeader>
							<CardContent className="flex items-center justify-between px-5 pt-2 pb-5 text-sm font-semibold text-primary">
								Ver productos
								<ArrowRight
									className="size-4 transition-transform duration-300 group-hover:translate-x-1"
									aria-hidden="true"
								/>
							</CardContent>
						</Card>
					</Link>
					<Link
						to="/categorias"
						className="group rounded-2xl focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
					>
						<Card className="h-full gap-0 overflow-hidden border-accent/30 bg-accent/15 py-0 shadow-sm transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-accent/60 group-hover:shadow-md">
							<CardHeader className="gap-2 p-5">
								<span className="flex size-11 items-center justify-center rounded-2xl bg-accent text-accent-foreground shadow-sm">
									<LayoutGrid className="size-5" aria-hidden="true" />
								</span>
								<CardTitle className="font-display text-2xl font-semibold">
									Categorías
								</CardTitle>
								<CardDescription className="text-sm leading-relaxed text-muted-foreground">
									Explora la tienda por tipo y ve directo a lo que buscas.
								</CardDescription>
							</CardHeader>
							<CardContent className="flex items-center justify-between px-5 pt-2 pb-5 text-sm font-semibold text-primary">
								Ver categorías
								<ArrowRight
									className="size-4 transition-transform duration-300 group-hover:translate-x-1"
									aria-hidden="true"
								/>
							</CardContent>
						</Card>
					</Link>
				</div>
			</section>

			<section className="scroll-reveal relative overflow-hidden rounded-[2rem] bg-primary px-6 py-7 text-primary-foreground shadow-2xl shadow-primary/30">
				<div
					className="pointer-events-none absolute -top-16 -right-16 size-48 rounded-full bg-accent/25 blur-2xl"
					aria-hidden="true"
				/>
				<div className="relative flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-7">
					<div className="brand-glow shrink-0 rounded-full p-1.5 ring-1 ring-primary-foreground/25">
						<video
							className="size-28 rounded-full object-cover sm:size-32"
							src="/logo-video.mp4"
							poster="/logo.jpg"
							autoPlay
							muted
							loop
							playsInline
							preload="metadata"
							width={500}
							height={500}
							aria-label="Logotipo animado de Los Varela"
						/>
					</div>
					<div className="flex flex-col gap-3">
						<Badge variant="secondary" className="w-fit rounded-full">
							Hecho para acompañarte
						</Badge>
						<h2 className="font-display text-3xl leading-tight font-semibold tracking-tight text-balance">
							Una tienda pensada para acompañarte.
						</h2>
						<p className="text-sm leading-relaxed text-primary-foreground/80">
							En Los Varela creemos que comprar debe ser sencillo: encuentras lo
							que necesitas, sin vueltas y a tu ritmo.
						</p>
						<Button
							asChild
							variant="secondary"
							className="group mt-1 h-11 w-full rounded-full active:scale-[0.98] sm:w-fit"
						>
							<Link to="/categorias">
								Conoce la tienda
								<ArrowRight
									data-icon="inline-end"
									className="transition-transform duration-300 group-hover:translate-x-1"
								/>
							</Link>
						</Button>
					</div>
				</div>
			</section>

			<section className="scroll-reveal flex flex-col gap-5 rounded-[2rem] border border-border/80 bg-secondary/60 p-6 shadow-sm">
				<div className="flex flex-col gap-2">
					<h2 className="font-display text-3xl font-semibold tracking-tight text-balance">
						Empieza por lo esencial.
					</h2>
					<p className="text-sm leading-relaxed text-muted-foreground">
						Explora el catálogo completo o descubre nuevas categorías.
					</p>
				</div>
				<div className="flex flex-col gap-3 sm:flex-row">
					<Button
						asChild
						className="group h-12 w-full rounded-full text-base active:scale-[0.98] sm:w-auto"
					>
						<Link to="/productos">
							Ver productos
							<ArrowRight
								data-icon="inline-end"
								className="transition-transform duration-300 group-hover:translate-x-1"
							/>
						</Link>
					</Button>
					<Button
						asChild
						variant="ghost"
						className="h-12 w-full rounded-full text-base text-secondary-foreground hover:bg-card/70 sm:w-auto"
					>
						<Link to="/categorias">Ver categorías</Link>
					</Button>
				</div>
			</section>

			<footer className="flex items-center justify-between gap-3 border-t border-border/70 pt-5 pb-1 text-xs text-muted-foreground md:hidden">
				<span>© {new Date().getFullYear()} Los Varela</span>
				<span>Hecho para tu día a día.</span>
			</footer>
		</div>
	);
}
