import { Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "#/components/ui/button";

interface CartClearButtonProps {
	onConfirm: () => void;
}

export function CartClearButton({ onConfirm }: CartClearButtonProps) {
	const [isConfirming, setIsConfirming] = useState(false);
	const triggerRef = useRef<HTMLButtonElement>(null);
	const cancelRef = useRef<HTMLButtonElement>(null);
	const restoreFocusRef = useRef(false);

	useEffect(() => {
		if (isConfirming) {
			cancelRef.current?.focus();
			return;
		}

		if (restoreFocusRef.current) {
			restoreFocusRef.current = false;
			triggerRef.current?.focus();
		}
	}, [isConfirming]);

	const cancelConfirmation = () => {
		restoreFocusRef.current = true;
		setIsConfirming(false);
	};

	if (!isConfirming) {
		return (
			<Button
				ref={triggerRef}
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
		<fieldset
			aria-labelledby="clear-cart-question"
			className="motion-fade m-0 flex w-full min-w-0 flex-col gap-2 rounded-2xl border border-destructive/25 bg-destructive/5 p-2.5 sm:w-auto"
		>
			<legend className="sr-only">Confirmar vaciado del carrito</legend>
			<p
				id="clear-cart-question"
				className="text-center text-xs font-medium text-destructive sm:text-left"
			>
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
					ref={cancelRef}
					type="button"
					variant="outline"
					size="sm"
					className="h-11 flex-1 rounded-full px-3 text-xs"
					onClick={cancelConfirmation}
				>
					Cancelar
				</Button>
			</div>
		</fieldset>
	);
}
