import { ArrowUp } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Button } from "#/components/ui/button";

const SHOW_AFTER_SCROLL_PX = 480;

export function BackToTopButton() {
	const [isVisible, setIsVisible] = useState(false);

	useEffect(() => {
		const handleScroll = () => {
			const nextVisible = window.scrollY > SHOW_AFTER_SCROLL_PX;
			setIsVisible((previous) =>
				previous === nextVisible ? previous : nextVisible,
			);
		};

		handleScroll();
		window.addEventListener("scroll", handleScroll, { passive: true });

		return () => window.removeEventListener("scroll", handleScroll);
	}, []);

	const scrollToTop = useCallback(() => {
		const prefersReducedMotion = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;

		window.scrollTo({
			top: 0,
			behavior: prefersReducedMotion ? "auto" : "smooth",
		});
	}, []);

	if (!isVisible) return null;

	return (
		<Button
			type="button"
			variant="outline"
			size="icon"
			onClick={scrollToTop}
			aria-label="Volver arriba"
			className="back-to-top fixed right-4 bottom-[calc(6.5rem+env(safe-area-inset-bottom))] z-40 size-12 rounded-full border-border/80 bg-card/95 text-primary shadow-xl shadow-primary/20 backdrop-blur-md hover:bg-secondary md:right-6 md:bottom-6"
		>
			<ArrowUp data-icon="inline-start" aria-hidden="true" />
		</Button>
	);
}
