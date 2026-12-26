import { useForm } from "@tanstack/react-form";
import { Save, X } from "lucide-react";
import { useState } from "react";
import {
	AdminFormField,
	getFieldError,
} from "#/components/admin/admin-form-field";
import { Button } from "#/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import { Spinner } from "#/components/ui/spinner";
import { Switch } from "#/components/ui/switch";
import {
	categoryTitleValidator,
	imageFileValidator,
} from "#/lib/admin-validation";
import {
	useAdminCreateCategory,
	useAdminUpdateCategory,
} from "#/lib/api/admin";
import type { Category } from "#/lib/api/schemas";

interface CategoryAdminFormProps {
	token: string;
	category: Category | null;
	onDone: () => void;
	onCancel: () => void;
}

interface CategoryFormValues {
	title: string;
	is_active: boolean;
	image: File | null;
}

export function CategoryAdminForm({
	token,
	category,
	onDone,
	onCancel,
}: CategoryAdminFormProps) {
	const isEditing = Boolean(category);
	const createCategory = useAdminCreateCategory(token);
	const updateCategory = useAdminUpdateCategory(token);
	const [submitError, setSubmitError] = useState<string | null>(null);

	const defaultValues: CategoryFormValues = {
		title: category?.title ?? "",
		is_active: category?.is_active ?? true,
		image: null,
	};

	const form = useForm({
		defaultValues,
		onSubmit: async ({ value }) => {
			setSubmitError(null);

			const errors = [
				categoryTitleValidator(value.title),
				imageFileValidator(value.image, { required: !isEditing }),
			].filter((error): error is string => Boolean(error));

			if (errors.length > 0) {
				setSubmitError(errors[0] ?? "Revisa los campos del formulario.");
				return;
			}

			const formData = new FormData();
			formData.set("title", value.title.trim());
			formData.set("is_active", value.is_active ? "true" : "false");
			if (value.image) {
				formData.set("image", value.image);
			}

			try {
				if (category) {
					await updateCategory.mutateAsync({ id: category.id, formData });
				} else {
					await createCategory.mutateAsync(formData);
				}
				onDone();
			} catch (error) {
				setSubmitError(
					error instanceof Error
						? error.message
						: "No se pudo guardar la categoría. Inténtalo de nuevo.",
				);
			}
		},
	});

	const isBusy = createCategory.isPending || updateCategory.isPending;

	return (
		<Card className="gap-0 overflow-hidden rounded-3xl border-primary/20 py-0 shadow-lg shadow-primary/5">
			<CardHeader className="border-b border-border/70 bg-secondary/40 px-4 py-4 sm:px-5">
				<div className="flex flex-col gap-1">
					<CardTitle className="font-display text-xl font-semibold tracking-tight">
						{isEditing ? "Editar categoría" : "Nueva categoría"}
					</CardTitle>
					<CardDescription className="text-sm leading-relaxed">
						{isEditing
							? "Actualiza el nombre, estado o imagen de la categoría."
							: "Agrega una categoría para organizar los productos de la tienda."}
					</CardDescription>
				</div>
			</CardHeader>

			<CardContent className="px-4 py-5 sm:px-5">
				<form
					noValidate
					className="flex flex-col gap-4"
					onSubmit={(event) => {
						event.preventDefault();
						event.stopPropagation();
						void form.handleSubmit();
					}}
				>
					<form.Field
						name="title"
						validators={{
							onChange: ({ value }) => categoryTitleValidator(value),
						}}
					>
						{(field) => {
							const error = getFieldError(field);
							const id = "category-title";
							return (
								<AdminFormField id={id} label="Nombre" error={error}>
									<Input
										id={id}
										name={field.name}
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(event) => field.handleChange(event.target.value)}
										placeholder="Hogar"
										aria-invalid={Boolean(error)}
										aria-describedby={error ? `${id}-error` : undefined}
										className="h-11 text-base"
									/>
								</AdminFormField>
							);
						}}
					</form.Field>

					<form.Field
						name="image"
						validators={{
							onChange: ({ value }) =>
								imageFileValidator(value, { required: !isEditing }),
						}}
					>
						{(field) => {
							const error = getFieldError(field);
							const id = "category-image";
							return (
								<AdminFormField
									id={id}
									label={isEditing ? "Nueva imagen (opcional)" : "Imagen"}
									error={error}
									description={
										isEditing
											? "Si no eliges una imagen, se conserva la actual."
											: "JPG, PNG, WebP, GIF o AVIF. Máximo 4 MB."
									}
								>
									<div className="flex flex-col gap-3">
										{category ? (
											<img
												src={category.image}
												alt={`Imagen actual de ${category.title}`}
												width={96}
												height={96}
												className="size-24 rounded-2xl border border-border object-cover"
											/>
										) : null}
										<Input
											id={id}
											name={field.name}
											type="file"
											accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
											onChange={(event) =>
												field.handleChange(event.target.files?.[0] ?? null)
											}
											aria-invalid={Boolean(error)}
											aria-describedby={
												error ? `${id}-error` : `${id}-description`
											}
											className="h-11 cursor-pointer py-2 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-secondary file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-secondary-foreground"
										/>
										{field.state.value ? (
											<p className="truncate text-xs text-muted-foreground">
												Archivo seleccionado: {field.state.value.name}
											</p>
										) : null}
									</div>
								</AdminFormField>
							);
						}}
					</form.Field>

					<form.Field name="is_active">
						{(field) => {
							const id = "category-active";
							return (
								<div className="flex items-center justify-between gap-3 rounded-2xl border border-border/80 bg-muted/40 p-3.5">
									<div className="flex flex-col gap-0.5">
										<Label htmlFor={id}>Visible en la tienda</Label>
										<p className="text-xs leading-relaxed text-muted-foreground">
											Las categorías inactivas se ocultan del catálogo público.
										</p>
									</div>
									<Switch
										id={id}
										checked={field.state.value}
										onCheckedChange={(checked) => field.handleChange(checked)}
										aria-label="Visible en la tienda"
									/>
								</div>
							);
						}}
					</form.Field>

					{submitError ? (
						<div
							role="alert"
							className="rounded-xl border border-destructive/30 bg-destructive/5 px-3.5 py-3 text-sm leading-relaxed text-destructive"
						>
							{submitError}
						</div>
					) : null}

					<div className="flex flex-col-reverse gap-2 border-t border-border/70 pt-4 sm:flex-row sm:justify-end">
						<Button
							type="button"
							variant="outline"
							className="h-11 rounded-full"
							onClick={onCancel}
							disabled={isBusy}
						>
							<X data-icon="inline-start" aria-hidden="true" />
							Cancelar
						</Button>
						<form.Subscribe
							selector={(state) =>
								[state.canSubmit, state.isSubmitting] as const
							}
						>
							{([canSubmit, isSubmitting]) => (
								<Button
									type="submit"
									className="h-11 rounded-full"
									disabled={!canSubmit || isSubmitting || isBusy}
								>
									{isSubmitting || isBusy ? (
										<>
											<Spinner data-icon="inline-start" aria-hidden="true" />
											Guardando...
										</>
									) : (
										<>
											<Save data-icon="inline-start" aria-hidden="true" />
											{isEditing ? "Guardar cambios" : "Crear categoría"}
										</>
									)}
								</Button>
							)}
						</form.Subscribe>
					</div>
				</form>
			</CardContent>
		</Card>
	);
}
