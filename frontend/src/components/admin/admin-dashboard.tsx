import { useQueryClient } from "@tanstack/react-query";
import { getRouteApi, Link } from "@tanstack/react-router";
import {
	Eye,
	EyeOff,
	LayoutGrid,
	LogOut,
	type LucideIcon,
	Package,
	PackageSearch,
	Pencil,
	Plus,
	Search,
	Trash2,
	TriangleAlert,
	X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { CategoryAdminForm } from "#/components/admin/category-admin-form";
import { ProductAdminForm } from "#/components/admin/product-admin-form";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/components/ui/empty";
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
import { Separator } from "#/components/ui/separator";
import { Skeleton } from "#/components/ui/skeleton";
import { Spinner } from "#/components/ui/spinner";
import { Switch } from "#/components/ui/switch";
import { useAdminStore } from "#/lib/admin-store";
import {
	adminKeys,
	useAdminCatalog,
	useAdminDeleteCategory,
	useAdminDeleteProduct,
	useAdminUpdateCategory,
	useAdminUpdateProduct,
} from "#/lib/api/admin";
import type { Category, Product } from "#/lib/api/schemas";
import { formatPrice } from "#/lib/format";
import { normalizeSearchText } from "#/lib/search";
import { cn } from "#/lib/utils";

const adminRouteApi = getRouteApi("/admin");

interface AdminDashboardProps {
	token: string;
}

type ProductFormState =
	| { mode: "create" }
	| { mode: "edit"; product: Product }
	| null;

type CategoryFormState =
	| { mode: "create" }
	| { mode: "edit"; category: Category }
	| null;

type ProductVisibilityFilter = "all" | "active" | "inactive";
type ProductSortFilter = "default" | "price-asc" | "price-desc" | "title-asc";

const visibilityOptions: Array<{
	value: ProductVisibilityFilter;
	label: string;
}> = [
	{ value: "all", label: "Todos" },
	{ value: "active", label: "Activos" },
	{ value: "inactive", label: "Ocultos" },
];

function getErrorMessage(error: unknown, fallback: string): string {
	return error instanceof Error && error.message ? error.message : fallback;
}

export function AdminDashboard({ token }: AdminDashboardProps) {
	const search = adminRouteApi.useSearch();
	const activeTab = search.tab ?? "productos";
	const logout = useAdminStore((state) => state.logout);
	const queryClient = useQueryClient();

	const catalogQuery = useAdminCatalog(token);
	const updateProduct = useAdminUpdateProduct(token);
	const deleteProduct = useAdminDeleteProduct(token);
	const updateCategory = useAdminUpdateCategory(token);
	const deleteCategory = useAdminDeleteCategory(token);

	const [productForm, setProductForm] = useState<ProductFormState>(null);
	const [categoryForm, setCategoryForm] = useState<CategoryFormState>(null);
	const productFormRef = useRef<HTMLDivElement>(null);
	const categoryFormRef = useRef<HTMLDivElement>(null);
	const [productSearch, setProductSearch] = useState("");
	const [productVisibility, setProductVisibility] =
		useState<ProductVisibilityFilter>("all");
	const [productCategoryId, setProductCategoryId] = useState("all");
	const [productSort, setProductSort] = useState<ProductSortFilter>("default");
	const [categorySearch, setCategorySearch] = useState("");
	const [deleteProductId, setDeleteProductId] = useState<string | null>(null);
	const [deleteCategoryId, setDeleteCategoryId] = useState<string | null>(null);
	const [actionError, setActionError] = useState<string | null>(null);

	const products = catalogQuery.data?.products ?? [];
	const categories = catalogQuery.data?.categories ?? [];

	const productFilter = normalizeSearchText(productSearch.trim());
	const filteredProducts = products
		.filter((product) => {
			if (productVisibility === "active" && !product.is_active) {
				return false;
			}
			if (productVisibility === "inactive" && product.is_active) {
				return false;
			}
			if (
				productCategoryId !== "all" &&
				product.category_id !== productCategoryId
			) {
				return false;
			}
			if (!productFilter) {
				return true;
			}
			return [
				product.title,
				product.slug,
				product.category,
				product.description,
			].some((value) => normalizeSearchText(value).includes(productFilter));
		})
		.sort((left, right) => {
			switch (productSort) {
				case "price-asc":
					return left.price - right.price;
				case "price-desc":
					return right.price - left.price;
				case "title-asc":
					return left.title.localeCompare(right.title, "es-MX");
				default:
					return 0;
			}
		});

	const hasProductFilters = Boolean(
		productFilter ||
			productVisibility !== "all" ||
			productCategoryId !== "all" ||
			productSort !== "default",
	);

	const clearProductFilters = () => {
		setProductSearch("");
		setProductVisibility("all");
		setProductCategoryId("all");
		setProductSort("default");
	};

	const categoryFilter = normalizeSearchText(categorySearch.trim());
	const filteredCategories = categoryFilter
		? categories.filter((category) =>
				normalizeSearchText(category.title).includes(categoryFilter),
			)
		: categories;

	const activeProducts = products.filter((product) => product.is_active).length;
	const inactiveProducts = products.length - activeProducts;

	useEffect(() => {
		if (!productForm) {
			return;
		}
		const wrapper = productFormRef.current;
		if (!wrapper) {
			return;
		}
		const prefersReducedMotion = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;
		wrapper.scrollIntoView({
			behavior: prefersReducedMotion ? "auto" : "smooth",
			block: "start",
		});
	}, [productForm]);

	useEffect(() => {
		if (!categoryForm) {
			return;
		}
		const wrapper = categoryFormRef.current;
		if (!wrapper) {
			return;
		}
		const prefersReducedMotion = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;
		wrapper.scrollIntoView({
			behavior: prefersReducedMotion ? "auto" : "smooth",
			block: "start",
		});
	}, [categoryForm]);

	const handleLogout = () => {
		logout();
		setProductForm(null);
		setCategoryForm(null);
		setActionError(null);
		queryClient.removeQueries({ queryKey: adminKeys.all() });
	};

	const handleToggleProduct = async (product: Product) => {
		setActionError(null);
		const formData = new FormData();
		formData.set("is_active", String(!product.is_active));

		try {
			await updateProduct.mutateAsync({ id: product.id, formData });
		} catch (error) {
			setActionError(
				getErrorMessage(error, "No se pudo actualizar el estado del producto."),
			);
		}
	};

	const handleDeleteProduct = async (id: string) => {
		setActionError(null);

		try {
			await deleteProduct.mutateAsync(id);
			setDeleteProductId(null);
		} catch (error) {
			setActionError(
				getErrorMessage(error, "No se pudo eliminar el producto."),
			);
		}
	};

	const handleToggleCategory = async (category: Category) => {
		setActionError(null);
		const formData = new FormData();
		formData.set("is_active", String(!category.is_active));

		try {
			await updateCategory.mutateAsync({ id: category.id, formData });
		} catch (error) {
			setActionError(
				getErrorMessage(
					error,
					"No se pudo actualizar el estado de la categoría.",
				),
			);
		}
	};

	const handleDeleteCategory = async (id: string) => {
		setActionError(null);

		if (products.some((product) => product.category_id === id)) {
			setDeleteCategoryId(null);
			setActionError(
				"No se puede eliminar la categoría mientras tenga productos asociados. Elimina primero sus productos.",
			);
			return;
		}

		try {
			await deleteCategory.mutateAsync(id);
			setDeleteCategoryId(null);
		} catch (error) {
			setActionError(
				getErrorMessage(error, "No se pudo eliminar la categoría."),
			);
		}
	};

	return (
		<div className="landing-atmosphere page-enter flex flex-col gap-5 py-1">
			<header className="motion-soft flex flex-col gap-4">
				<div className="flex items-center justify-between gap-3">
					<Link
						to="/"
						aria-label="Ir a la tienda de Los Varela"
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
					<Button
						type="button"
						variant="outline"
						size="sm"
						className="h-10 rounded-full bg-card/70"
						onClick={handleLogout}
					>
						<LogOut data-icon="inline-start" aria-hidden="true" />
						Cerrar sesión
					</Button>
				</div>

				<div className="flex flex-col gap-1.5">
					<div className="flex flex-wrap items-center gap-2">
						<h1 className="font-display text-3xl font-semibold tracking-tight">
							Administración
						</h1>
						<Badge variant="secondary" className="rounded-full">
							Panel privado
						</Badge>
					</div>
					<p className="text-sm leading-relaxed text-muted-foreground">
						Gestiona los productos y categorías que se muestran en la tienda.
					</p>
				</div>
			</header>

			<section
				aria-label="Resumen del catálogo"
				className="motion-soft grid grid-cols-2 gap-2.5 sm:grid-cols-4"
				style={{ animationDelay: "70ms" }}
			>
				<StatCard
					label="Productos"
					value={products.length}
					icon={Package}
					index={0}
				/>
				<StatCard label="Activos" value={activeProducts} icon={Eye} index={1} />
				<StatCard
					label="Categorías"
					value={categories.length}
					icon={LayoutGrid}
					index={2}
				/>
				<StatCard
					label="Productos ocultos"
					value={inactiveProducts}
					icon={EyeOff}
					index={3}
				/>
			</section>

			<nav
				aria-label="Secciones de administración"
				className="motion-soft grid grid-cols-2 gap-1 rounded-full border border-border/80 bg-card p-1 shadow-sm"
				style={{ animationDelay: "110ms" }}
			>
				<Link
					to="/admin"
					search={{ tab: "productos" }}
					aria-current={activeTab === "productos" ? "page" : undefined}
					className={cn(
						"inline-flex h-11 items-center justify-center gap-2 rounded-full px-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
						activeTab === "productos"
							? "bg-primary text-primary-foreground shadow-sm"
							: "text-muted-foreground hover:bg-secondary hover:text-primary",
					)}
				>
					<Package className="size-4" aria-hidden="true" />
					Productos
					<Badge
						variant={activeTab === "productos" ? "secondary" : "outline"}
						className="h-5 min-w-5 justify-center px-1.5 text-[0.7rem] tabular-nums"
					>
						{products.length}
					</Badge>
				</Link>
				<Link
					to="/admin"
					search={{ tab: "categorias" }}
					aria-current={activeTab === "categorias" ? "page" : undefined}
					className={cn(
						"inline-flex h-11 items-center justify-center gap-2 rounded-full px-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
						activeTab === "categorias"
							? "bg-primary text-primary-foreground shadow-sm"
							: "text-muted-foreground hover:bg-secondary hover:text-primary",
					)}
				>
					<LayoutGrid className="size-4" aria-hidden="true" />
					Categorías
					<Badge
						variant={activeTab === "categorias" ? "secondary" : "outline"}
						className="h-5 min-w-5 justify-center px-1.5 text-[0.7rem] tabular-nums"
					>
						{categories.length}
					</Badge>
				</Link>
			</nav>

			{actionError ? (
				<div
					role="alert"
					className="flex items-start gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/5 px-3.5 py-3 text-sm leading-relaxed text-destructive"
				>
					<TriangleAlert
						className="mt-0.5 size-4 shrink-0"
						aria-hidden="true"
					/>
					<p className="min-w-0 flex-1">{actionError}</p>
					<Button
						type="button"
						variant="ghost"
						size="xs"
						className="shrink-0 rounded-full text-destructive hover:bg-destructive/10"
						onClick={() => setActionError(null)}
					>
						Cerrar
					</Button>
				</div>
			) : null}

			{catalogQuery.isPending ? (
				<AdminCatalogSkeleton />
			) : catalogQuery.isError ? (
				<Empty className="rounded-3xl border border-dashed border-border bg-card">
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<TriangleAlert aria-hidden="true" />
						</EmptyMedia>
						<EmptyTitle className="font-display">
							No pudimos cargar el catálogo
						</EmptyTitle>
						<EmptyDescription>
							{getErrorMessage(
								catalogQuery.error,
								"Revisa tu conexión e inténtalo de nuevo.",
							)}
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						<Button
							type="button"
							className="h-11 rounded-full"
							onClick={() => void catalogQuery.refetch()}
						>
							Reintentar
						</Button>
						<Button
							type="button"
							variant="outline"
							className="h-11 rounded-full"
							onClick={handleLogout}
						>
							Cerrar sesión
						</Button>
					</EmptyContent>
				</Empty>
			) : activeTab === "productos" ? (
				<section
					aria-labelledby="admin-productos-title"
					className="flex flex-col gap-4"
				>
					<div className="flex flex-wrap items-end justify-between gap-3">
						<div className="flex flex-col gap-1">
							<h2
								id="admin-productos-title"
								className="font-display text-2xl font-semibold tracking-tight"
							>
								Productos
							</h2>
							<p className="text-sm text-muted-foreground">
								{products.length}{" "}
								{products.length === 1
									? "producto en el catálogo"
									: "productos en el catálogo"}
							</p>
						</div>
						{!productForm ? (
							<Button
								type="button"
								className="h-11 rounded-full shadow-md shadow-primary/20"
								disabled={categories.length === 0}
								onClick={() => setProductForm({ mode: "create" })}
							>
								<Plus data-icon="inline-start" aria-hidden="true" />
								Nuevo producto
							</Button>
						) : null}
					</div>

					{productForm ? (
						<div ref={productFormRef} className="scroll-mt-4">
							<ProductAdminForm
								key={
									productForm.mode === "edit"
										? `edit-${productForm.product.id}`
										: "create"
								}
								token={token}
								categories={categories}
								product={
									productForm.mode === "edit" ? productForm.product : null
								}
								onDone={() => setProductForm(null)}
								onCancel={() => setProductForm(null)}
							/>
						</div>
					) : null}

					{products.length === 0 ? (
						<Empty className="rounded-3xl border border-dashed border-border bg-card">
							<EmptyHeader>
								<EmptyMedia variant="icon">
									<PackageSearch aria-hidden="true" />
								</EmptyMedia>
								<EmptyTitle className="font-display">
									Aún no hay productos
								</EmptyTitle>
								<EmptyDescription>
									Agrega el primer producto para empezar a llenar el catálogo.
								</EmptyDescription>
							</EmptyHeader>
						</Empty>
					) : (
						<>
							<div className="flex flex-col gap-3 rounded-2xl border border-border/80 bg-background/60 p-3">
								<div className="relative">
									<Search
										className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
										aria-hidden="true"
									/>
									<Input
										type="search"
										value={productSearch}
										onChange={(event) => setProductSearch(event.target.value)}
										placeholder="Buscar productos..."
										aria-label="Buscar productos"
										className="h-11 rounded-full bg-card pr-4 pl-9 text-base"
									/>
								</div>

								<fieldset className="flex min-w-0 flex-col gap-1.5 border-0 p-0">
									<legend className="text-xs font-semibold text-muted-foreground">
										Visibilidad
									</legend>
									<div className="grid grid-cols-3 gap-1 rounded-full border border-border/80 bg-card p-1 shadow-sm">
										{visibilityOptions.map((option) => {
											const isActive = productVisibility === option.value;
											return (
												<Button
													key={option.value}
													type="button"
													variant={isActive ? "default" : "ghost"}
													size="sm"
													aria-pressed={isActive}
													className={cn(
														"h-9 rounded-full px-2 text-xs font-semibold",
														isActive
															? "shadow-sm"
															: "text-muted-foreground hover:bg-secondary hover:text-primary",
													)}
													onClick={() => setProductVisibility(option.value)}
												>
													{option.label}
												</Button>
											);
										})}
									</div>
								</fieldset>

								<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
									<div className="flex flex-col gap-1.5">
										<Label
											htmlFor="admin-product-category-filter"
											className="text-xs font-semibold text-muted-foreground"
										>
											Categoría
										</Label>
										<Select
											value={productCategoryId}
											onValueChange={setProductCategoryId}
										>
											<SelectTrigger
												id="admin-product-category-filter"
												className="h-11 w-full rounded-full bg-card text-sm"
											>
												<SelectValue />
											</SelectTrigger>
											<SelectContent>
												<SelectGroup>
													<SelectItem value="all">Todas</SelectItem>
													{categories.map((category) => (
														<SelectItem key={category.id} value={category.id}>
															{category.title}
														</SelectItem>
													))}
												</SelectGroup>
											</SelectContent>
										</Select>
									</div>

									<div className="flex flex-col gap-1.5">
										<Label
											htmlFor="admin-product-sort-filter"
											className="text-xs font-semibold text-muted-foreground"
										>
											Ordenar por
										</Label>
										<Select
											value={productSort}
											onValueChange={(value) =>
												setProductSort(value as ProductSortFilter)
											}
										>
											<SelectTrigger
												id="admin-product-sort-filter"
												className="h-11 w-full rounded-full bg-card text-sm"
											>
												<SelectValue />
											</SelectTrigger>
											<SelectContent>
												<SelectGroup>
													<SelectItem value="default">Recientes</SelectItem>
													<SelectItem value="price-asc">
														Precio: menor a mayor
													</SelectItem>
													<SelectItem value="price-desc">
														Precio: mayor a menor
													</SelectItem>
													<SelectItem value="title-asc">Nombre: A–Z</SelectItem>
												</SelectGroup>
											</SelectContent>
										</Select>
									</div>
								</div>

								<div className="flex flex-wrap items-center justify-between gap-2">
									<p
										className="text-xs text-muted-foreground"
										aria-live="polite"
									>
										Mostrando{" "}
										<span className="font-semibold text-foreground">
											{filteredProducts.length}
										</span>{" "}
										de {products.length} productos
									</p>
									{hasProductFilters ? (
										<Button
											type="button"
											variant="outline"
											size="sm"
											className="h-9 rounded-full"
											onClick={clearProductFilters}
										>
											<X data-icon="inline-start" aria-hidden="true" />
											Limpiar filtros
										</Button>
									) : null}
								</div>
							</div>

							{filteredProducts.length === 0 ? (
								<Empty className="rounded-3xl border border-dashed border-border bg-card">
									<EmptyHeader>
										<EmptyMedia variant="icon">
											<Search aria-hidden="true" />
										</EmptyMedia>
										<EmptyTitle className="font-display">
											Sin resultados
										</EmptyTitle>
										<EmptyDescription>
											No encontramos productos con esos filtros. Prueba con otra
											búsqueda o ajusta la visibilidad y la categoría.
										</EmptyDescription>
									</EmptyHeader>
									{hasProductFilters ? (
										<EmptyContent>
											<Button
												type="button"
												variant="outline"
												className="h-11 rounded-full"
												onClick={clearProductFilters}
											>
												Limpiar filtros
											</Button>
										</EmptyContent>
									) : null}
								</Empty>
							) : (
								<ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
									{filteredProducts.map((product) => {
										const isDeleting =
											deleteProduct.isPending &&
											deleteProduct.variables === product.id;
										const isToggling =
											updateProduct.isPending &&
											updateProduct.variables?.id === product.id;

										return (
											<li key={product.id}>
												<article className="flex h-full flex-col gap-3 rounded-2xl border border-border/80 bg-card p-3 shadow-sm">
													<div className="flex gap-3">
														<div className="size-20 shrink-0 overflow-hidden rounded-xl bg-muted">
															<img
																src={product.image}
																alt=""
																width={160}
																height={160}
																loading="lazy"
																decoding="async"
																className="size-full object-cover"
															/>
														</div>
														<div className="min-w-0 flex-1">
															<div className="flex items-start justify-between gap-2">
																<h3 className="line-clamp-2 font-display text-base leading-tight font-semibold">
																	{product.title}
																</h3>
																<Badge
																	variant={
																		product.is_active ? "secondary" : "outline"
																	}
																	className="shrink-0 rounded-full"
																>
																	{product.is_active ? "Activo" : "Inactivo"}
																</Badge>
															</div>
															<p className="mt-1 truncate text-xs text-muted-foreground">
																{product.category} · /{product.slug}
															</p>
															<p className="mt-1.5 text-sm font-bold text-primary">
																{formatPrice(product.price)}
															</p>
														</div>
													</div>

													<Separator />

													<div className="flex flex-wrap items-center justify-between gap-2">
														<div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
															<Switch
																checked={product.is_active}
																disabled={isToggling || isDeleting}
																onCheckedChange={() =>
																	void handleToggleProduct(product)
																}
																aria-label={
																	product.is_active
																		? `Ocultar ${product.title}`
																		: `Activar ${product.title}`
																}
															/>
															<span>
																{isToggling
																	? "Actualizando..."
																	: product.is_active
																		? "Visible"
																		: "Oculto"}
															</span>
														</div>
														<div className="flex items-center gap-1">
															<Button
																type="button"
																variant="outline"
																size="sm"
																className="h-9 rounded-full"
																onClick={() =>
																	setProductForm({ mode: "edit", product })
																}
															>
																<Pencil
																	data-icon="inline-start"
																	aria-hidden="true"
																/>
																Editar
															</Button>
															<Button
																type="button"
																variant="ghost"
																size="sm"
																className="h-9 rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive"
																onClick={() => setDeleteProductId(product.id)}
															>
																<Trash2
																	data-icon="inline-start"
																	aria-hidden="true"
																/>
																Eliminar
															</Button>
														</div>
													</div>

													{deleteProductId === product.id ? (
														<div className="flex flex-col gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3">
															<p className="text-sm leading-relaxed">
																¿Eliminar <strong>{product.title}</strong>? Esta
																acción no se puede deshacer.
															</p>
															<div className="flex flex-wrap gap-2">
																<Button
																	type="button"
																	variant="destructive"
																	size="sm"
																	className="h-10 rounded-full"
																	disabled={isDeleting}
																	onClick={() =>
																		void handleDeleteProduct(product.id)
																	}
																>
																	{isDeleting ? (
																		<>
																			<Spinner
																				data-icon="inline-start"
																				aria-hidden="true"
																			/>
																			Eliminando...
																		</>
																	) : (
																		"Sí, eliminar"
																	)}
																</Button>
																<Button
																	type="button"
																	variant="outline"
																	size="sm"
																	className="h-10 rounded-full"
																	disabled={isDeleting}
																	onClick={() => setDeleteProductId(null)}
																>
																	Cancelar
																</Button>
															</div>
														</div>
													) : null}
												</article>
											</li>
										);
									})}
								</ul>
							)}
						</>
					)}
				</section>
			) : (
				<section
					aria-labelledby="admin-categorias-title"
					className="flex flex-col gap-4"
				>
					<div className="flex flex-wrap items-end justify-between gap-3">
						<div className="flex flex-col gap-1">
							<h2
								id="admin-categorias-title"
								className="font-display text-2xl font-semibold tracking-tight"
							>
								Categorías
							</h2>
							<p className="text-sm text-muted-foreground">
								{categories.length}{" "}
								{categories.length === 1
									? "categoría en la tienda"
									: "categorías en la tienda"}
							</p>
						</div>
						{!categoryForm ? (
							<Button
								type="button"
								className="h-11 rounded-full shadow-md shadow-primary/20"
								onClick={() => setCategoryForm({ mode: "create" })}
							>
								<Plus data-icon="inline-start" aria-hidden="true" />
								Nueva categoría
							</Button>
						) : null}
					</div>

					{categoryForm ? (
						<div ref={categoryFormRef} className="scroll-mt-4">
							<CategoryAdminForm
								key={
									categoryForm.mode === "edit"
										? `edit-${categoryForm.category.id}`
										: "create"
								}
								token={token}
								category={
									categoryForm.mode === "edit" ? categoryForm.category : null
								}
								onDone={() => setCategoryForm(null)}
								onCancel={() => setCategoryForm(null)}
							/>
						</div>
					) : null}

					{categories.length === 0 ? (
						<Empty className="rounded-3xl border border-dashed border-border bg-card">
							<EmptyHeader>
								<EmptyMedia variant="icon">
									<PackageSearch aria-hidden="true" />
								</EmptyMedia>
								<EmptyTitle className="font-display">
									Aún no hay categorías
								</EmptyTitle>
								<EmptyDescription>
									Crea la primera categoría para organizar tus productos.
								</EmptyDescription>
							</EmptyHeader>
						</Empty>
					) : (
						<>
							<div className="relative">
								<Search
									className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
									aria-hidden="true"
								/>
								<Input
									type="search"
									value={categorySearch}
									onChange={(event) => setCategorySearch(event.target.value)}
									placeholder="Buscar categoría por nombre"
									aria-label="Buscar categorías"
									className="h-11 rounded-full bg-card pr-4 pl-9 text-base"
								/>
							</div>

							{filteredCategories.length === 0 ? (
								<Empty className="rounded-3xl border border-dashed border-border bg-card">
									<EmptyHeader>
										<EmptyMedia variant="icon">
											<Search aria-hidden="true" />
										</EmptyMedia>
										<EmptyTitle className="font-display">
											Sin resultados
										</EmptyTitle>
										<EmptyDescription>
											No encontramos categorías con “{categorySearch.trim()}”.
										</EmptyDescription>
									</EmptyHeader>
									<EmptyContent>
										<Button
											type="button"
											variant="outline"
											className="h-11 rounded-full"
											onClick={() => setCategorySearch("")}
										>
											Limpiar búsqueda
										</Button>
									</EmptyContent>
								</Empty>
							) : (
								<ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
									{filteredCategories.map((category) => {
										const isDeleting =
											deleteCategory.isPending &&
											deleteCategory.variables === category.id;
										const isToggling =
											updateCategory.isPending &&
											updateCategory.variables?.id === category.id;
										const categoryProductCount = products.filter(
											(product) => product.category_id === category.id,
										).length;

										return (
											<li key={category.id}>
												<article className="flex h-full flex-col gap-3 rounded-2xl border border-border/80 bg-card p-3 shadow-sm">
													<div className="flex items-center gap-3">
														<img
															src={category.image}
															alt=""
															width={128}
															height={128}
															loading="lazy"
															decoding="async"
															className="size-16 shrink-0 rounded-xl object-cover"
														/>
														<div className="min-w-0 flex-1">
															<div className="flex items-start justify-between gap-2">
																<h3 className="truncate font-display text-base font-semibold">
																	{category.title}
																</h3>
																<Badge
																	variant={
																		category.is_active ? "secondary" : "outline"
																	}
																	className="shrink-0 rounded-full"
																>
																	{category.is_active ? "Activa" : "Inactiva"}
																</Badge>
															</div>
														</div>
													</div>

													<Separator />

													<div className="flex flex-wrap items-center justify-between gap-2">
														<div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
															<Switch
																checked={category.is_active}
																disabled={isToggling || isDeleting}
																onCheckedChange={() =>
																	void handleToggleCategory(category)
																}
																aria-label={
																	category.is_active
																		? `Ocultar ${category.title}`
																		: `Activar ${category.title}`
																}
															/>
															<span>
																{isToggling
																	? "Actualizando..."
																	: category.is_active
																		? "Visible"
																		: "Oculta"}
															</span>
														</div>
														<div className="flex items-center gap-1">
															<Button
																type="button"
																variant="outline"
																size="sm"
																className="h-9 rounded-full"
																onClick={() =>
																	setCategoryForm({ mode: "edit", category })
																}
															>
																<Pencil
																	data-icon="inline-start"
																	aria-hidden="true"
																/>
																Editar
															</Button>
															<Button
																type="button"
																variant="ghost"
																size="sm"
																className="h-9 rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive"
																onClick={() => setDeleteCategoryId(category.id)}
															>
																<Trash2
																	data-icon="inline-start"
																	aria-hidden="true"
																/>
																Eliminar
															</Button>
														</div>
													</div>

													{deleteCategoryId === category.id ? (
														<div className="flex flex-col gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3">
															<p className="text-sm leading-relaxed">
																¿Eliminar <strong>{category.title}</strong>?{" "}
																{categoryProductCount > 0
																	? `Tiene ${categoryProductCount} ${
																			categoryProductCount === 1
																				? "producto"
																				: "productos"
																		}. Elimínalos primero para poder borrarla.`
																	: "Esta acción no se puede deshacer."}
															</p>
															<div className="flex flex-wrap gap-2">
																<Button
																	type="button"
																	variant="destructive"
																	size="sm"
																	className="h-10 rounded-full"
																	disabled={
																		isDeleting || categoryProductCount > 0
																	}
																	onClick={() =>
																		void handleDeleteCategory(category.id)
																	}
																>
																	{isDeleting ? (
																		<>
																			<Spinner
																				data-icon="inline-start"
																				aria-hidden="true"
																			/>
																			Eliminando...
																		</>
																	) : (
																		"Sí, eliminar"
																	)}
																</Button>
																<Button
																	type="button"
																	variant="outline"
																	size="sm"
																	className="h-10 rounded-full"
																	disabled={isDeleting}
																	onClick={() => setDeleteCategoryId(null)}
																>
																	Cancelar
																</Button>
															</div>
														</div>
													) : null}
												</article>
											</li>
										);
									})}
								</ul>
							)}
						</>
					)}
				</section>
			)}
		</div>
	);
}

function StatCard({
	label,
	value,
	icon: Icon,
	index,
}: {
	label: string;
	value: number;
	icon: LucideIcon;
	index: number;
}) {
	return (
		<div
			className="motion-card flex items-center gap-3 rounded-2xl border border-border/80 bg-card p-3 shadow-sm transition-shadow duration-300 hover:shadow-md"
			style={{ animationDelay: `${80 + index * 45}ms` }}
		>
			<span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
				<Icon className="size-4" aria-hidden="true" />
			</span>
			<div className="min-w-0">
				<p className="font-display text-2xl leading-none font-semibold tabular-nums">
					{value}
				</p>
				<p className="mt-1 truncate text-xs font-medium text-muted-foreground">
					{label}
				</p>
			</div>
		</div>
	);
}

export function AdminCatalogSkeleton() {
	return (
		<output
			aria-label="Cargando administración"
			className="motion-fade flex flex-col gap-4"
		>
			<div className="flex items-center justify-between gap-3">
				<Skeleton className="h-8 w-40 rounded-full" />
				<Skeleton className="h-11 w-36 rounded-full" />
			</div>
			<Skeleton className="h-11 w-full rounded-full" />
			<div className="grid grid-cols-1 gap-3 md:grid-cols-2">
				{Array.from({ length: 4 }).map((_, index) => (
					<Skeleton
						// biome-ignore lint/suspicious/noArrayIndexKey: static loading placeholders
						key={index}
						className="h-44 w-full rounded-2xl"
					/>
				))}
			</div>
		</output>
	);
}
