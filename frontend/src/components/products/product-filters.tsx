import { useForm } from "@tanstack/react-form";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { useState } from "react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select";
import type { ProductOrdering } from "#/lib/api/params";
import { cn } from "#/lib/utils";

const PRICE_PATTERN = /^\d+(?:\.\d{1,2})?$/;
const ORDERING_DEFAULT = "default";

const orderingOptions = [
	{ value: ORDERING_DEFAULT, label: "Recomendados" },
	{ value: "-created_at", label: "Más recientes" },
	{ value: "price", label: "Precio: menor a mayor" },
	{ value: "-price", label: "Precio: mayor a menor" },
	{ value: "title", label: "Nombre: A–Z" },
	{ value: "-title", label: "Nombre: Z–A" },
] as const;

interface ProductFiltersProps {
	minPrice?: number;
	maxPrice?: number;
	ordering?: ProductOrdering;
	onApply: (filters: {
		min_price?: number;
		max_price?: number;
		ordering?: ProductOrdering;
	}) => void;
	onClear: () => void;
}

interface FilterFormValues {
	min_price: string;
	max_price: string;
	ordering: string;
}

interface FieldLike {
	state: {
		meta: {
			errors: readonly unknown[];
		};
	};
}

function validateOptionalPrice(value: string) {
	const normalized = value.trim();
	if (normalized === "") {
		return undefined;
	}
	if (!PRICE_PATTERN.test(normalized)) {
		return "Ingresa un precio válido (ej. 250.00).";
	}
	return undefined;
}

function getFieldError(field: FieldLike) {
	const firstError = field.state.meta.errors.find(
		(error) => error !== undefined && error !== null && error !== "",
	);
	if (firstError === undefined) {
		return undefined;
	}
	return typeof firstError === "string" ? firstError : String(firstError);
}

export function ProductFilters({
	minPrice,
	maxPrice,
	ordering,
	onApply,
	onClear,
}: ProductFiltersProps) {
	const normalizedOrdering =
		ordering && ordering !== "-updated_at" ? ordering : ORDERING_DEFAULT;
	const hasActiveFilters =
		minPrice !== undefined ||
		maxPrice !== undefined ||
		normalizedOrdering !== ORDERING_DEFAULT;
	const activeFilterCount = [
		minPrice !== undefined,
		maxPrice !== undefined,
		normalizedOrdering !== ORDERING_DEFAULT,
	].filter(Boolean).length;
	const [isOpen, setIsOpen] = useState(hasActiveFilters);
	const [rangeError, setRangeError] = useState<string | null>(null);
	const rangeErrorId = rangeError ? "filter-price-range-error" : undefined;

	const form = useForm({
		defaultValues: {
			min_price: minPrice !== undefined ? String(minPrice) : "",
			max_price: maxPrice !== undefined ? String(maxPrice) : "",
			ordering: normalizedOrdering,
		} satisfies FilterFormValues,
		onSubmit: ({ value }) => {
			const minPriceValue = value.min_price.trim();
			const maxPriceValue = value.max_price.trim();
			const minError = validateOptionalPrice(minPriceValue);
			const maxError = validateOptionalPrice(maxPriceValue);

			if (minError || maxError) {
				setRangeError(minError ?? maxError ?? "Revisa el rango de precio.");
				return;
			}

			const parsedMin =
				minPriceValue === "" ? undefined : Number(minPriceValue);
			const parsedMax =
				maxPriceValue === "" ? undefined : Number(maxPriceValue);

			if (
				parsedMin !== undefined &&
				parsedMax !== undefined &&
				parsedMin > parsedMax
			) {
				setRangeError(
					"El precio mínimo no puede ser mayor que el precio máximo.",
				);
				return;
			}

			setRangeError(null);
			onApply({
				min_price: parsedMin,
				max_price: parsedMax,
				ordering:
					value.ordering === ORDERING_DEFAULT
						? undefined
						: (value.ordering as ProductOrdering),
			});
		},
	});

	const handleClear = () => {
		setRangeError(null);
		form.reset();
		onClear();
	};

	return (
		<div className="flex flex-col gap-3 lg:gap-4 lg:border-t lg:border-border/70 lg:pt-4">
			<Button
				type="button"
				variant="outline"
				className="h-11 w-full justify-between rounded-full border-border/80 bg-card px-4 text-sm font-semibold shadow-none sm:w-auto lg:hidden"
				aria-expanded={isOpen}
				aria-controls="product-advanced-filters"
				onClick={() => setIsOpen((open) => !open)}
			>
				<span className="flex items-center gap-2">
					<SlidersHorizontal data-icon="inline-start" aria-hidden="true" />
					Precio y orden
					{activeFilterCount > 0 ? (
						<Badge
							variant="secondary"
							className="h-5 min-w-5 justify-center rounded-full px-1.5 text-[0.7rem] tabular-nums"
						>
							{activeFilterCount}
						</Badge>
					) : null}
				</span>
				<ChevronDown
					className={cn(
						"size-4 shrink-0 text-muted-foreground transition-transform duration-200",
						isOpen && "rotate-180",
					)}
					aria-hidden="true"
				/>
			</Button>

			<h3 className="hidden items-center gap-2 font-display text-xl font-semibold tracking-tight lg:flex">
				<SlidersHorizontal
					className="size-4 text-muted-foreground"
					aria-hidden="true"
				/>
				Precio y orden
				{activeFilterCount > 0 ? (
					<Badge
						variant="secondary"
						className="h-5 min-w-5 justify-center rounded-full px-1.5 text-[0.7rem] tabular-nums"
					>
						{activeFilterCount}
					</Badge>
				) : null}
			</h3>

			<form
				id="product-advanced-filters"
				noValidate
				className={cn(
					"motion-fade flex-col gap-3 lg:flex lg:border-t-0 lg:pt-0",
					isOpen ? "flex border-t border-border/70 pt-3" : "hidden",
				)}
				onSubmit={(event) => {
					event.preventDefault();
					event.stopPropagation();
					void form.handleSubmit();
				}}
			>
				<div className="grid grid-cols-2 gap-2.5">
					<form.Field
						name="min_price"
						validators={{
							onChange: ({ value }) => validateOptionalPrice(value),
						}}
					>
						{(field) => {
							const error = getFieldError(field);
							return (
								<div className="flex flex-col gap-1.5">
									<Label
										htmlFor="filter-min-price"
										className="text-xs font-semibold text-muted-foreground"
									>
										Precio mínimo
									</Label>
									<Input
										id="filter-min-price"
										name={field.name}
										type="number"
										inputMode="decimal"
										min="0"
										step="0.01"
										placeholder="0"
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(event) => {
											setRangeError(null);
											field.handleChange(event.target.value);
										}}
										aria-invalid={Boolean(error)}
										aria-describedby={
											[error ? "filter-min-price-error" : null, rangeErrorId]
												.filter(Boolean)
												.join(" ") || undefined
										}
										className="h-11 rounded-full bg-background text-base"
									/>
									{error ? (
										<p
											id="filter-min-price-error"
											role="alert"
											className="text-xs text-destructive"
										>
											{error}
										</p>
									) : null}
								</div>
							);
						}}
					</form.Field>

					<form.Field
						name="max_price"
						validators={{
							onChange: ({ value }) => validateOptionalPrice(value),
						}}
					>
						{(field) => {
							const error = getFieldError(field);
							return (
								<div className="flex flex-col gap-1.5">
									<Label
										htmlFor="filter-max-price"
										className="text-xs font-semibold text-muted-foreground"
									>
										Precio máximo
									</Label>
									<Input
										id="filter-max-price"
										name={field.name}
										type="number"
										inputMode="decimal"
										min="0"
										step="0.01"
										placeholder="Sin límite"
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(event) => {
											setRangeError(null);
											field.handleChange(event.target.value);
										}}
										aria-invalid={Boolean(error)}
										aria-describedby={
											[error ? "filter-max-price-error" : null, rangeErrorId]
												.filter(Boolean)
												.join(" ") || undefined
										}
										className="h-11 rounded-full bg-background text-base"
									/>
									{error ? (
										<p
											id="filter-max-price-error"
											role="alert"
											className="text-xs text-destructive"
										>
											{error}
										</p>
									) : null}
								</div>
							);
						}}
					</form.Field>
				</div>

				<form.Field name="ordering">
					{(field) => (
						<div className="flex flex-col gap-1.5">
							<Label
								htmlFor="filter-ordering"
								className="text-xs font-semibold text-muted-foreground"
							>
								Ordenar por
							</Label>
							<Select
								value={field.state.value}
								onValueChange={(value) => field.handleChange(value)}
							>
								<SelectTrigger
									id="filter-ordering"
									className="h-11 w-full rounded-full bg-background text-sm"
								>
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									<SelectGroup>
										{orderingOptions.map((option) => (
											<SelectItem key={option.value} value={option.value}>
												{option.label}
											</SelectItem>
										))}
									</SelectGroup>
								</SelectContent>
							</Select>
						</div>
					)}
				</form.Field>

				{rangeError ? (
					<p
						id="filter-price-range-error"
						role="alert"
						className="rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs leading-relaxed text-destructive"
					>
						{rangeError}
					</p>
				) : null}

				<div className="flex gap-2">
					<form.Subscribe
						selector={(state) => [state.canSubmit, state.isSubmitting] as const}
					>
						{([canSubmit, isSubmitting]) => (
							<Button
								type="submit"
								className="h-11 flex-1 rounded-full"
								disabled={!canSubmit || isSubmitting}
							>
								Aplicar filtros
							</Button>
						)}
					</form.Subscribe>
					{hasActiveFilters ? (
						<Button
							type="button"
							variant="outline"
							className="h-11 rounded-full"
							onClick={handleClear}
						>
							<X data-icon="inline-start" aria-hidden="true" />
							Limpiar
						</Button>
					) : null}
				</div>
			</form>
		</div>
	);
}
