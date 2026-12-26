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
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select";
import { Spinner } from "#/components/ui/spinner";
import { Switch } from "#/components/ui/switch";
import { Textarea } from "#/components/ui/textarea";
import {
	imageFileValidator,
	productCategoryValidator,
	productDescriptionValidator,
	productFakePriceValidator,
	productPriceValidator,
	productTitleValidator,
} from "#/lib/admin-validation";
import { useAdminCreateProduct, useAdminUpdateProduct } from "#/lib/api/admin";
import type { Category, Product } from "#/lib/api/schemas";
import { slugifyProductTitle } from "#/lib/slug";

interface ProductAdminFormProps {
	token: string;
	categories: Category[];
	product: Product | null;
	onDone: () => void;
	onCancel: () => void;
}

interface ProductFormValues {
	title: string;
	category_id: string;
	price: string;
	fake_price: string;
	description: string;
	is_active: boolean;
	image: File | null;
}

export function ProductAdminForm({
	token,
	categories,
	product,
	onDone,
	onCancel,
}: ProductAdminFormProps) {
	const isEditing = Boolean(product);
	const createProduct = useAdminCreateProduct(token);
	const updateProduct = useAdminUpdateProduct(token);
	const [submitError, setSubmitError] = useState<string | null>(null);

	const defaultValues: ProductFormValues = {
		title: product?.title ?? "",
		category_id: product?.category_id ?? categories[0]?.id ?? "",
		price: product ? String(product.price) : "",
		fake_price:
			product?.fake_price !== null && product?.fake_price !== undefined
				? String(product.fake_price)
				: "",
		description: product?.description ?? "",
		is_active: product?.is_active ?? true,
		image: null,
	};

	const form = useForm({
		defaultValues,
		onSubmit: async ({ value }) => {
			setSubmitError(null);

			const errors = [
				productTitleValidator(value.title),
				productCategoryValidator(value.category_id),
				productPriceValidator(value.price),
				productFakePriceValidator(value.fake_price, value.price),
				productDescriptionValidator(value.description),
				imageFileValidator(value.image, { required: !isEditing }),
			].filter((error): error is string => Boolean(error));

			if (errors.length > 0) {
				setSubmitError(errors[0] ?? "Revisa los campos del formulario.");
				return;
			}

			const formData = new FormData();
			formData.set("title", value.title.trim());
			formData.set("slug", slugifyProductTitle(value.title));
			formData.set("category_id", value.category_id);
			formData.set("price", value.price.trim());
			formData.set("fake_price", value.fake_price.trim());
			formData.set("description", value.description.trim());
			formData.set("is_active", value.is_active ? "true" : "false");
			if (value.image) {
				formData.set("image", value.image);
			}

			try {
				if (product) {
					await updateProduct.mutateAsync({ id: product.id, formData });
				} else {
					await createProduct.mutateAsync(formData);
				}
				onDone();
			} catch (error) {
				setSubmitError(
					error instanceof Error
						? error.message
						: "No se pudo guardar el producto. Inténtalo de nuevo.",
				);
			}
		},
	});

	const isBusy = createProduct.isPending || updateProduct.isPending;

	return (
		<Card className="gap-0 overflow-hidden rounded-3xl border-primary/20 py-0 shadow-lg shadow-primary/5">
			<CardHeader className="border-b border-border/70 bg-secondary/40 px-4 py-4 sm:px-5">
				<div className="flex flex-col gap-1">
					<CardTitle className="font-display text-xl font-semibold tracking-tight">
						{isEditing ? "Editar producto" : "Nuevo producto"}
					</CardTitle>
					<CardDescription className="text-sm leading-relaxed">
						{isEditing
							? "Actualiza los datos del producto. La imagen actual se conserva si no eliges otra."
							: "Completa los datos para agregar un producto al catálogo."}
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
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<form.Field
							name="title"
							validators={{
								onChange: ({ value }) => productTitleValidator(value),
							}}
						>
							{(field) => {
								const error = getFieldError(field);
								const id = "product-title";
								return (
									<AdminFormField
										id={id}
										label="Nombre"
										error={error}
										className="sm:col-span-2"
									>
										<Input
											id={id}
											name={field.name}
											value={field.state.value}
											onBlur={field.handleBlur}
											onChange={(event) =>
												field.handleChange(event.target.value)
											}
											placeholder="Camisa de algodón"
											aria-invalid={Boolean(error)}
											aria-describedby={error ? `${id}-error` : undefined}
											className="h-11 text-base"
										/>
									</AdminFormField>
								);
							}}
						</form.Field>

						<form.Field
							name="category_id"
							validators={{
								onChange: ({ value }) => productCategoryValidator(value),
							}}
						>
							{(field) => {
								const error = getFieldError(field);
								const id = "product-category";
								return (
									<AdminFormField
										id={id}
										label="Categoría"
										error={error}
										className="sm:col-span-2"
									>
										<Select
											value={field.state.value || undefined}
											onValueChange={(value) => field.handleChange(value)}
										>
											<SelectTrigger
												id={id}
												aria-invalid={Boolean(error)}
												aria-describedby={error ? `${id}-error` : undefined}
												className="h-11 w-full bg-card text-base"
											>
												<SelectValue placeholder="Selecciona una categoría" />
											</SelectTrigger>
											<SelectContent>
												<SelectGroup>
													{categories.map((category) => (
														<SelectItem key={category.id} value={category.id}>
															{category.title}
															{category.is_active ? "" : " (inactiva)"}
														</SelectItem>
													))}
												</SelectGroup>
											</SelectContent>
										</Select>
									</AdminFormField>
								);
							}}
						</form.Field>

						<form.Field
							name="price"
							validators={{
								onChange: ({ value }) => productPriceValidator(value),
							}}
						>
							{(field) => {
								const error = getFieldError(field);
								const id = "product-price";
								return (
									<AdminFormField id={id} label="Precio (USD)" error={error}>
										<Input
											id={id}
											name={field.name}
											type="number"
											inputMode="decimal"
											min="0"
											step="0.01"
											value={field.state.value}
											onBlur={field.handleBlur}
											onChange={(event) =>
												field.handleChange(event.target.value)
											}
											placeholder="199.00"
											aria-invalid={Boolean(error)}
											aria-describedby={error ? `${id}-error` : undefined}
											className="h-11 text-base"
										/>
									</AdminFormField>
								);
							}}
						</form.Field>

						<form.Field
							name="fake_price"
							validators={{
								onChange: ({ value }) =>
									productFakePriceValidator(value, form.getFieldValue("price")),
							}}
						>
							{(field) => {
								const error = getFieldError(field);
								const id = "product-fake-price";
								return (
									<AdminFormField
										id={id}
										label="Precio anterior (USD, opcional)"
										error={error}
									>
										<Input
											id={id}
											name={field.name}
											type="number"
											inputMode="decimal"
											min="0"
											step="0.01"
											value={field.state.value}
											onBlur={field.handleBlur}
											onChange={(event) =>
												field.handleChange(event.target.value)
											}
											placeholder="249.00"
											aria-invalid={Boolean(error)}
											aria-describedby={error ? `${id}-error` : undefined}
											className="h-11 text-base"
										/>
									</AdminFormField>
								);
							}}
						</form.Field>

						<form.Field
							name="description"
							validators={{
								onChange: ({ value }) => productDescriptionValidator(value),
							}}
						>
							{(field) => {
								const error = getFieldError(field);
								const id = "product-description";
								return (
									<AdminFormField
										id={id}
										label="Descripción"
										error={error}
										className="sm:col-span-2"
									>
										<Textarea
											id={id}
											name={field.name}
											rows={4}
											value={field.state.value}
											onBlur={field.handleBlur}
											onChange={(event) =>
												field.handleChange(event.target.value)
											}
											placeholder="Describe el producto, sus materiales y usos."
											aria-invalid={Boolean(error)}
											aria-describedby={error ? `${id}-error` : undefined}
											className="min-h-28 text-base"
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
								const id = "product-image";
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
										className="sm:col-span-2"
									>
										<div className="flex flex-col gap-3">
											{product ? (
												<img
													src={product.image}
													alt={`Imagen actual de ${product.title}`}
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
					</div>

					<form.Field name="is_active">
						{(field) => {
							const id = "product-active";
							return (
								<div className="flex items-center justify-between gap-3 rounded-2xl border border-border/80 bg-muted/40 p-3.5">
									<div className="flex flex-col gap-0.5">
										<Label htmlFor={id}>Visible en la tienda</Label>
										<p className="text-xs leading-relaxed text-muted-foreground">
											Los productos inactivos se ocultan del catálogo público.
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

					{categories.length === 0 ? (
						<p className="text-sm text-muted-foreground">
							Primero crea una categoría para poder agregar productos.
						</p>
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
									disabled={
										!canSubmit ||
										isSubmitting ||
										isBusy ||
										categories.length === 0
									}
								>
									{isSubmitting || isBusy ? (
										<>
											<Spinner data-icon="inline-start" aria-hidden="true" />
											Guardando...
										</>
									) : (
										<>
											<Save data-icon="inline-start" aria-hidden="true" />
											{isEditing ? "Guardar cambios" : "Crear producto"}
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
