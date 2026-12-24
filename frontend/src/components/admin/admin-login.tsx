import { useForm } from "@tanstack/react-form";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, Eye, EyeOff, LockKeyhole } from "lucide-react";
import { useState } from "react";
import {
	AdminFormField,
	getFieldError,
} from "#/components/admin/admin-form-field";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
} from "#/components/ui/card";
import { Input } from "#/components/ui/input";
import { Spinner } from "#/components/ui/spinner";
import { useAdminStore } from "#/lib/admin-store";
import { adminLogin } from "#/lib/api/admin.functions";

export function AdminLogin() {
	const adminLoginFn = useServerFn(adminLogin);
	const login = useAdminStore((state) => state.login);
	const [showPassword, setShowPassword] = useState(false);
	const [authError, setAuthError] = useState<string | null>(null);

	const form = useForm({
		defaultValues: {
			password: "",
		},
		onSubmit: async ({ value }) => {
			setAuthError(null);

			try {
				const result = await adminLoginFn({
					data: { password: value.password },
				});

				if (!result.ok) {
					setAuthError(result.message);
					return;
				}

				login(result.token);
			} catch {
				setAuthError("No se pudo verificar la contraseña. Inténtalo de nuevo.");
			}
		},
	});

	return (
		<div className="landing-atmosphere page-enter flex flex-col gap-5 py-3">
			<header className="flex items-center justify-between gap-3">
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
					Acceso privado
				</Badge>
			</header>

			<Card className="motion-rise gap-0 overflow-hidden rounded-3xl border-border/80 py-0 shadow-xl shadow-primary/10">
				<CardHeader className="gap-4 px-5 pt-6 sm:px-6">
					<span className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md shadow-primary/20">
						<LockKeyhole className="size-5" aria-hidden="true" />
					</span>
					<div className="flex flex-col gap-1.5">
						<h1 className="font-display text-3xl font-semibold tracking-tight">
							Administración
						</h1>
						<CardDescription className="text-sm leading-relaxed">
							Ingresa la contraseña de administrador para gestionar productos y
							categorías de la tienda.
						</CardDescription>
					</div>
				</CardHeader>

				<CardContent className="px-5 pt-5 pb-6 sm:px-6">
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
							name="password"
							validators={{
								onChange: ({ value }) =>
									value.trim().length === 0
										? "Ingresa la contraseña de administrador."
										: undefined,
							}}
						>
							{(field) => {
								const error = getFieldError(field);
								const passwordId = "admin-password";

								return (
									<AdminFormField
										id={passwordId}
										label="Contraseña"
										error={error}
									>
										<div className="relative">
											<Input
												id={passwordId}
												name={field.name}
												type={showPassword ? "text" : "password"}
												autoComplete="current-password"
												autoFocus
												placeholder="Contraseña de administrador"
												value={field.state.value}
												onBlur={field.handleBlur}
												onChange={(event) =>
													field.handleChange(event.target.value)
												}
												aria-invalid={Boolean(error)}
												aria-describedby={
													error ? `${passwordId}-error` : undefined
												}
												className="h-11 pr-12 text-base"
											/>
											<Button
												type="button"
												variant="ghost"
												size="icon-sm"
												className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded-full text-muted-foreground hover:text-primary"
												aria-label={
													showPassword
														? "Ocultar contraseña"
														: "Mostrar contraseña"
												}
												onClick={() => setShowPassword((visible) => !visible)}
											>
												{showPassword ? (
													<EyeOff data-icon="inline-start" aria-hidden="true" />
												) : (
													<Eye data-icon="inline-start" aria-hidden="true" />
												)}
											</Button>
										</div>
									</AdminFormField>
								);
							}}
						</form.Field>

						{authError ? (
							<div
								role="alert"
								className="rounded-xl border border-destructive/30 bg-destructive/5 px-3.5 py-3 text-sm leading-relaxed text-destructive"
							>
								{authError}
							</div>
						) : null}

						<form.Subscribe
							selector={(state) =>
								[state.canSubmit, state.isSubmitting] as const
							}
						>
							{([canSubmit, isSubmitting]) => (
								<Button
									type="submit"
									size="lg"
									className="h-12 w-full rounded-full text-base shadow-md shadow-primary/20 active:scale-[0.99]"
									disabled={!canSubmit || isSubmitting}
								>
									{isSubmitting ? (
										<>
											<Spinner data-icon="inline-start" aria-hidden="true" />
											Verificando...
										</>
									) : (
										<>
											Entrar
											<ArrowRight data-icon="inline-end" aria-hidden="true" />
										</>
									)}
								</Button>
							)}
						</form.Subscribe>
					</form>
				</CardContent>
			</Card>

			<p
				className="motion-soft px-2 text-center text-xs leading-relaxed text-muted-foreground"
				style={{ animationDelay: "160ms" }}
			>
				La sesión se guarda únicamente en este dispositivo. Puedes cerrarla
				cuando quieras desde el panel.
			</p>
		</div>
	);
}
