import { Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "#/components/ui/button";

interface CartClearButtonProps {
	onConfirm: () => void;
}

export function CartClearButton({ onConfirm }: CartClearButtonProps) {
	const [isConfirming, setIsConfirming] = useState(false);

	if (!isConfirming) {
		return (
			<Button
				type="button"
				variant="outline"
				size="sm"
				className="h-11 w-full rounded-full px-3 text-sm font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive sm:w-auto"
				onClick={() => setIsConfirming(true)}
			>
				<Trash2 data-icon="inline-start" aria-hidden="true" />
				Vaciar carrito
			</Button>
		);
	}

	return (
		<div className="motion-fade flex w-full flex-col gap-2 rounded-2xl border border-destructive/25 bg-destructive/5 p-2.5 sm:w-auto">
			<p className="text-center text-xs font-medium text-destructive sm:text-left">
				¿Vaciar el carrito?
			</p>
			<div className="flex gap-2">
				<Button
					type="button"
					variant="destructive"
					size="sm"
					className="h-11 flex-1 rounded-full px-3 text-xs"
					onClick={() => {
						setIsConfirming(false);
						onConfirm();
					}}
				>
					Sí, vaciar
				</Button>
				<Button
					type="button"
					variant="outline"
					size="sm"
					className="h-11 flex-1 rounded-full px-3 text-xs"
					onClick={() => setIsConfirming(false)}
				>
					Cancelar
				</Button>
			</div>
		</div>
	);
}
