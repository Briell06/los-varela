import { Link } from "@tanstack/react-router";
import {
	ArrowRight,
	CircleDollarSign,
	HeartHandshake,
	LayoutGrid,
	MessageCircle,
	Pause,
	Play,
	ShieldCheck,
	ShoppingBag,
	Sparkles,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { HomeCategoryPreview } from "#/components/home/home-category-preview";
import { HomeFeaturedProducts } from "#/components/home/home-featured-products";
import { HomeTrustBand } from "#/components/home/home-trust-band";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
} from "#/components/ui/card";

const values = [
	{ label: "Selección cuidada", icon: Sparkles },
	{ label: "Compra sencilla", icon: ShieldCheck },
	{ label: "Atención cercana", icon: HeartHandshake },
] as const;

export function HomePage() {
	const brandVideoRef = useRef<HTMLVideoElement>(null);
	const [isVideoPlaying, setIsVideoPlaying] = useState(false);

	useEffect(() => {
		const video = brandVideoRef.current;
		if (!video) return;

		const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
		const syncPlayback = () => {
			if (motionQuery.matches) {
				video.pause();
				return;
			}

			const playPromise = video.play();
			if (playPromise) {
				void playPromise.catch(() => {
					// Autoplay can be blocked by browser settings; the poster remains visible.
				});
			}
		};

		syncPlayback();
		motionQuery.addEventListener("change", syncPlayback);

		return () => motionQuery.removeEventListener("change", syncPlayback);
	}, []);

	const toggleBrandVideo = () => {
		const video = brandVideoRef.current;
		if (!video) return;

		if (video.paused) {
			const playPromise = video.play();
			if (playPromise) {
				void playPromise.catch(() => {
					// Browser settings may block playback; keep the poster visible.
				});
			}
			return;
		}

		video.pause();
	};

	return (
		<div className="landing-atmosphere page-enter relative isolate flex flex-col gap-8 md:gap-10 lg:gap-12">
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

			<section
				aria-labelledby="inicio-hero"
				className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-12 xl:gap-16"
			>
				<div className="flex flex-col gap-6 lg:gap-7">
					<div className="flex flex-col gap-4">
						<Badge
							variant="secondary"
							className="motion-rise hidden h-7 w-fit rounded-full px-3 text-xs md:inline-flex"
						>
							Tienda en línea
						</Badge>
						<h1
							id="inicio-hero"
							className="motion-rise font-display text-[2.75rem] leading-[0.98] font-semibold tracking-[-0.03em] text-balance sm:text-6xl lg:text-[4.25rem] xl:text-[4.75rem]"
							style={{ animationDelay: "80ms" }}
						>
							Lo esencial para tu día, elegido con calma.
						</h1>
						<p
							className="motion-rise max-w-md text-base leading-relaxed text-muted-foreground md:max-w-lg md:text-lg"
							style={{ animationDelay: "160ms" }}
						>
							Productos prácticos y duraderos para tu hogar y tu rutina,
							reunidos en una tienda sencilla de recorrer.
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
					<div
						className="motion-rise hidden flex-wrap items-center gap-2 md:flex"
						style={{ animationDelay: "320ms" }}
					>
						<Badge
							variant="outline"
							className="h-8 gap-1.5 rounded-full border-border/80 bg-card/70 px-3 text-xs font-semibold text-secondary-foreground"
						>
							<MessageCircle aria-hidden="true" />
							Pedido por WhatsApp
						</Badge>
						<Badge
							variant="outline"
							className="h-8 gap-1.5 rounded-full border-border/80 bg-card/70 px-3 text-xs font-semibold text-secondary-foreground"
						>
							<CircleDollarSign aria-hidden="true" />
							Precios en USD
						</Badge>
					</div>
				</div>

				<figure
					className="motion-media relative overflow-hidden rounded-[2rem] border border-border/80 bg-muted shadow-2xl shadow-primary/20 lg:rounded-[2.5rem]"
					style={{ animationDelay: "180ms" }}
				>
					<div className="relative aspect-[4/5] overflow-hidden sm:aspect-[5/4] lg:aspect-square">
						<img
							src="/hero-image.jpg"
							alt="Pasillo de tienda con el letrero de bienvenida y el logotipo de Los Varela"
							width={1024}
							height={1024}
							fetchPriority="high"
							decoding="async"
							className="size-full object-cover"
						/>
						<div
							className="pointer-events-none absolute inset-0 bg-gradient-to-t from-foreground/70 via-foreground/5 to-transparent"
							aria-hidden="true"
						/>
					</div>
					<figcaption className="absolute inset-x-4 bottom-4 flex items-center gap-3 rounded-2xl border border-border/70 bg-card/90 p-3 text-card-foreground shadow-lg backdrop-blur-md md:inset-x-5 md:bottom-5 md:p-4">
						<span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-primary md:size-10">
							<Sparkles className="size-4" aria-hidden="true" />
						</span>
						<span className="min-w-0">
							<span className="block font-display text-sm font-semibold md:text-base">
								Bienvenido a Los Varela
							</span>
							<span className="block text-xs text-muted-foreground md:text-sm">
								Lo que sí usas, siempre a mano.
							</span>
						</span>
					</figcaption>
				</figure>
			</section>

			<section
				aria-label="Lo que nos distingue"
				className="scroll-reveal grid grid-cols-3 gap-2 rounded-2xl border border-border/80 bg-card/85 p-3 shadow-sm backdrop-blur-sm md:gap-3 md:rounded-3xl md:p-4"
			>
				{values.map((value, index) => {
					const Icon = value.icon;

					return (
						<div
							key={value.label}
							className="motion-card flex flex-col items-center gap-2 text-center md:flex-row md:justify-center md:gap-3 md:text-left"
							style={{ animationDelay: `${index * 60}ms` }}
						>
							<span className="flex size-9 items-center justify-center rounded-full bg-secondary text-primary md:size-10">
								<Icon className="size-4 md:size-5" aria-hidden="true" />
							</span>
							<span className="text-xs leading-snug font-semibold text-secondary-foreground md:text-sm">
								{value.label}
							</span>
						</div>
					);
				})}
			</section>

			<section
				aria-labelledby="explora-tienda"
				className="scroll-reveal flex flex-col gap-4 md:gap-5"
			>
				<div className="flex flex-col gap-1.5">
					<h2
						id="explora-tienda"
						className="font-display text-3xl font-semibold tracking-tight md:text-4xl"
					>
						Encuentra lo tuyo
					</h2>
					<p className="text-sm leading-relaxed text-muted-foreground md:text-base">
						Dos caminos para llegar a lo que necesitas hoy.
					</p>
				</div>
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-4">
					<Link
						to="/productos"
						className="group rounded-2xl focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
					>
						<Card className="h-full gap-0 overflow-hidden border-border/80 bg-secondary py-0 shadow-sm transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-primary/30 group-hover:shadow-md">
							<CardHeader className="gap-2 p-5 md:p-6">
								<span className="flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm md:size-12">
									<ShoppingBag className="size-5" aria-hidden="true" />
								</span>
								<h3 className="font-display text-2xl leading-none font-semibold md:text-3xl">
									Productos
								</h3>
								<CardDescription className="text-sm leading-relaxed text-secondary-foreground/75 md:text-base">
									Recorre el catálogo completo y encuentra algo para ti.
								</CardDescription>
							</CardHeader>
							<CardContent className="flex items-center justify-between px-5 pt-2 pb-5 text-sm font-semibold text-primary md:px-6 md:pb-6 md:text-base">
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
							<CardHeader className="gap-2 p-5 md:p-6">
								<span className="flex size-11 items-center justify-center rounded-2xl bg-accent text-accent-foreground shadow-sm md:size-12">
									<LayoutGrid className="size-5" aria-hidden="true" />
								</span>
								<h3 className="font-display text-2xl leading-none font-semibold md:text-3xl">
									Categorías
								</h3>
								<CardDescription className="text-sm leading-relaxed text-muted-foreground md:text-base">
									Explora la tienda por tipo y ve directo a lo que buscas.
								</CardDescription>
							</CardHeader>
							<CardContent className="flex items-center justify-between px-5 pt-2 pb-5 text-sm font-semibold text-primary md:px-6 md:pb-6 md:text-base">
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

			<HomeFeaturedProducts />

			<HomeCategoryPreview />

			<section className="scroll-reveal relative overflow-hidden rounded-[2rem] bg-primary px-6 py-7 text-primary-foreground shadow-2xl shadow-primary/30 md:rounded-[2.5rem] md:px-10 md:py-10 lg:px-12 lg:py-12">
				<div
					className="pointer-events-none absolute -top-16 -right-16 size-48 rounded-full bg-accent/25 blur-2xl md:size-64"
					aria-hidden="true"
				/>
				<div className="relative flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-7 md:gap-10 lg:gap-12">
					<div className="brand-glow relative shrink-0 rounded-full p-1.5 ring-1 ring-primary-foreground/25 md:p-2">
						<video
							ref={brandVideoRef}
							id="brand-logo-video"
							className="size-28 rounded-full object-cover sm:size-32 md:size-40"
							src="/logo-video.mp4"
							poster="/logo.jpg"
							muted
							loop
							playsInline
							preload="metadata"
							width={500}
							height={500}
							aria-label="Logotipo animado de Los Varela"
							onPlay={() => setIsVideoPlaying(true)}
							onPause={() => setIsVideoPlaying(false)}
						/>
						<Button
							type="button"
							variant="outline"
							size="icon"
							onClick={toggleBrandVideo}
							aria-label={
								isVideoPlaying
									? "Pausar animación del logotipo"
									: "Reproducir animación del logotipo"
							}
							aria-controls="brand-logo-video"
							className="absolute -right-1 -bottom-1 z-10 size-11 rounded-full border-border/80 bg-card text-primary shadow-lg shadow-primary/20 hover:bg-secondary hover:text-primary focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
						>
							{isVideoPlaying ? (
								<Pause data-icon="inline-start" aria-hidden="true" />
							) : (
								<Play data-icon="inline-start" aria-hidden="true" />
							)}
						</Button>
					</div>
					<div className="flex flex-col gap-3 md:gap-4">
						<Badge variant="secondary" className="w-fit rounded-full">
							Hecho para acompañarte
						</Badge>
						<h2 className="font-display text-3xl leading-tight font-semibold tracking-tight text-balance md:text-4xl lg:max-w-2xl">
							Una tienda pensada para acompañarte.
						</h2>
						<p className="text-sm leading-relaxed text-primary-foreground/80 md:max-w-2xl md:text-base">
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

			<HomeTrustBand />

			<section className="scroll-reveal flex flex-col gap-5 rounded-[2rem] border border-border/80 bg-secondary/60 p-6 shadow-sm md:flex-row md:items-center md:justify-between md:gap-8 md:p-8 lg:px-10">
				<div className="flex flex-col gap-2">
					<h2 className="font-display text-3xl font-semibold tracking-tight text-balance md:text-4xl">
						Empieza por lo esencial.
					</h2>
					<p className="text-sm leading-relaxed text-muted-foreground md:max-w-xl md:text-base">
						Explora el catálogo completo o descubre nuevas categorías.
					</p>
				</div>
				<div className="flex flex-col gap-3 sm:flex-row md:shrink-0">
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
