import { useForm } from "@tanstack/react-form";
import { Search, X } from "lucide-react";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";

interface ProductSearchFormProps {
	initialQuery: string;
	onSearch: (query: string) => void;
}

export function ProductSearchForm({
	initialQuery,
	onSearch,
}: ProductSearchFormProps) {
	const form = useForm({
		defaultValues: {
			query: initialQuery,
		},
		onSubmit: ({ value }) => {
			onSearch(value.query.trim());
		},
	});

	return (
		<search>
			<form
				onSubmit={(event) => {
					event.preventDefault();
					event.stopPropagation();
					void form.handleSubmit();
				}}
				className="flex items-center gap-2 lg:flex-col lg:items-stretch"
			>
				<form.Field name="query">
					{(field) => (
						<div className="relative min-w-0 flex-1">
							<Label htmlFor="product-search" className="sr-only">
								Buscar productos
							</Label>
							<Search
								className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
								aria-hidden="true"
							/>
							<Input
								id="product-search"
								name={field.name}
								value={field.state.value}
								onBlur={field.handleBlur}
								onChange={(event) => field.handleChange(event.target.value)}
								placeholder="Buscar productos..."
								type="text"
								inputMode="search"
								enterKeyHint="search"
								autoComplete="off"
								className="h-12 rounded-full border-border/80 bg-background pr-11 pl-10 text-base shadow-none"
							/>
							{field.state.value ? (
								<Button
									type="button"
									variant="ghost"
									size="icon"
									className="motion-fade absolute top-1/2 right-1 size-10 -translate-y-1/2 rounded-full text-muted-foreground hover:text-foreground"
									aria-label="Limpiar búsqueda"
									onClick={() => {
										field.handleChange("");
										onSearch("");
									}}
								>
									<X data-icon="inline-start" aria-hidden="true" />
								</Button>
							) : null}
						</div>
					)}
				</form.Field>
				<Button
					type="submit"
					size="lg"
					className="h-12 shrink-0 rounded-full px-5 text-sm font-semibold shadow-md shadow-primary/20 active:scale-[0.97] lg:w-full"
				>
					Buscar
				</Button>
			</form>
		</search>
	);
}
