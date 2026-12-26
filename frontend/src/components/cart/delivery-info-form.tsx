import { revalidateLogic, useForm } from "@tanstack/react-form";
import { CheckCircle2, Info, MapPin, Save } from "lucide-react";
import { type ReactNode, useRef, useState } from "react";
import { Button } from "#/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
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
import {
	DELIVERY_LOCATIONS,
	getDeliveryLocation,
} from "#/lib/delivery-locations";
import { formatPrice } from "#/lib/format";
import { formatPhoneAsYouType, parsePhoneToE164 } from "#/lib/phone";
import { useUserStore } from "#/lib/user-store";
import {
	deliveryAddressValidator,
	deliveryLocationValidator,
	receiverNameValidator,
	receiverPhoneValidator,
	senderPhoneValidator,
} from "#/lib/user-validation";
import { cn } from "#/lib/utils";

interface DeliveryFormValues {
	receiverName: string;
	senderPhone: string;
	receiverPhone: string;
	addressId: string;
	address: string;
}

interface FieldLike {
	state: {
		meta: {
			errors: readonly unknown[];
			isTouched: boolean;
		};
	};
}

interface DeliveryFieldProps {
	id: string;
	label: string;
	error?: string;
	description?: ReactNode;
	className?: string;
	children: ReactNode;
}

function getInitialValues(): DeliveryFormValues {
	const { receiverName, senderPhone, receiverPhone, addressId, address } =
		useUserStore.getState();

	return {
		receiverName,
		senderPhone: senderPhone ? formatPhoneAsYouType(senderPhone, "US") : "",
		receiverPhone: receiverPhone
			? formatPhoneAsYouType(receiverPhone, "CU")
			: "",
		addressId,
		address,
	};
}

function getFieldError(field: FieldLike) {
	if (!field.state.meta.isTouched) {
		return undefined;
	}

	for (const error of field.state.meta.errors) {
		if (error === undefined || error === null || error === "") {
			continue;
		}
		if (typeof error === "string") {
			return error;
		}
		if (
			typeof error === "object" &&
			"message" in error &&
			typeof error.message === "string"
		) {
			return error.message;
		}
		return String(error);
	}

	return undefined;
}

function getDescribedBy(
	id: string,
	{ error, description }: { error?: string; description?: boolean },
) {
	const ids = [
		error ? `${id}-error` : null,
		description ? `${id}-description` : null,
	].filter(Boolean);

	return ids.length > 0 ? ids.join(" ") : undefined;
}

function DeliveryField({
	id,
	label,
	error,
	description,
	className,
	children,
}: DeliveryFieldProps) {
	return (
		<div className={cn("flex flex-col gap-1.5", className)}>
			<Label htmlFor={id} className="text-sm font-semibold text-foreground">
				{label}
			</Label>
			{children}
			{error ? (
				<p
					id={`${id}-error`}
					role="alert"
					className="text-sm leading-snug text-destructive"
				>
					{error}
				</p>
			) : null}
			{description ? (
				<p
					id={`${id}-description`}
					className="text-xs leading-relaxed text-muted-foreground"
				>
					{description}
				</p>
			) : null}
		</div>
	);
}

export function DeliveryInfoForm() {
	const saveUserInfo = useUserStore((state) => state.saveUserInfo);
	const setAddressId = useUserStore((state) => state.setAddressId);
	const [initialValues] = useState(getInitialValues);
	const [isSaved, setIsSaved] = useState(false);
	const formRef = useRef<HTMLFormElement>(null);

	const form = useForm({
		defaultValues: initialValues,
		validationLogic: revalidateLogic({
			mode: "change",
			modeAfterSubmission: "change",
		}),
		listeners: {
			onChange: () => setIsSaved(false),
		},
		onSubmit: ({ value }) => {
			const senderPhone = parsePhoneToE164(value.senderPhone, "US");
			const receiverPhone = parsePhoneToE164(value.receiverPhone, "CU");
			const location = getDeliveryLocation(value.addressId);
			const address = value.address.trim();

			if (!senderPhone || !receiverPhone || !location || !address) {
				return;
			}

			saveUserInfo({
				receiverName: value.receiverName.trim(),
				senderPhone,
				receiverPhone,
				addressId: location.id,
				address,
			});
			setIsSaved(true);
		},
		onSubmitInvalid: () => {
			requestAnimationFrame(() => {
				formRef.current
					?.querySelector<HTMLElement>('[aria-invalid="true"]')
					?.focus();
			});
		},
	});

	return (
		<section
			aria-labelledby="delivery-info-heading"
			className="motion-soft"
			style={{ animationDelay: "80ms" }}
		>
			<Card className="gap-0 overflow-hidden rounded-3xl border-border/80 bg-card py-0 shadow-sm">
				<CardHeader className="border-b border-border/70 bg-secondary/35 px-4 py-4 lg:px-6 lg:py-5">
					<div className="flex items-start gap-3">
						<span
							aria-hidden="true"
							className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary"
						>
							<MapPin className="size-5" />
						</span>
						<div className="flex min-w-0 flex-col gap-1">
							<h2
								id="delivery-info-heading"
								className="font-display text-xl font-semibold tracking-tight lg:text-2xl"
							>
								Datos de entrega
							</h2>
							<CardDescription className="text-sm leading-relaxed">
								Los guardamos en este dispositivo para que no tengas que
								escribirlos de nuevo.
							</CardDescription>
						</div>
					</div>
				</CardHeader>

				<CardContent className="px-4 py-5 lg:px-6 lg:py-6">
					<form
						ref={formRef}
						noValidate
						className="flex flex-col gap-5"
						onSubmit={(event) => {
							event.preventDefault();
							event.stopPropagation();
							void form.handleSubmit();
						}}
					>
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<form.Field
								name="receiverName"
								validators={{
									onDynamic: ({ value }) => receiverNameValidator(value),
								}}
							>
								{(field) => {
									const error = getFieldError(field);
									const id = "delivery-receiver-name";

									return (
										<DeliveryField
											id={id}
											label="Nombre de quien recibe"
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
												placeholder="Ej. María Pérez"
												autoComplete="shipping name"
												aria-invalid={Boolean(error)}
												aria-describedby={getDescribedBy(id, { error })}
												className="h-12 rounded-xl border-border/80 bg-card px-3.5 text-base"
											/>
										</DeliveryField>
									);
								}}
							</form.Field>

							<form.Field
								name="address"
								validators={{
									onDynamic: ({ value }) => deliveryAddressValidator(value),
								}}
							>
								{(field) => {
									const error = getFieldError(field);
									const id = "delivery-exact-address";

									return (
										<DeliveryField
											id={id}
											label="Dirección exacta"
											error={error}
											description="Calle, número y cualquier referencia útil para llegar."
											className="sm:col-span-2"
										>
											<Input
												id={id}
												name={field.name}
												type="text"
												autoComplete="street-address"
												value={field.state.value}
												onBlur={field.handleBlur}
												onChange={(event) =>
													field.handleChange(event.target.value)
												}
												placeholder="Ej. Avenida 30, número 45, reparto…"
												maxLength={200}
												aria-invalid={Boolean(error)}
												aria-describedby={getDescribedBy(id, {
													error,
													description: true,
												})}
												className="h-12 rounded-xl border-border/80 bg-card px-3.5 text-base"
											/>
										</DeliveryField>
									);
								}}
							</form.Field>

							<form.Field
								name="senderPhone"
								validators={{
									onDynamic: ({ value }) => senderPhoneValidator(value),
								}}
							>
								{(field) => {
									const error = getFieldError(field);
									const id = "delivery-sender-phone";

									return (
										<DeliveryField
											id={id}
											label="Teléfono del remitente (EE. UU.)"
											error={error}
											description={
												<span className="flex items-start gap-1.5">
													<Info
														className="mt-0.5 size-3.5 shrink-0 text-primary"
														aria-hidden="true"
													/>
													<span>
														Solo lo usaremos si necesitamos contactarte sobre tu
														pedido.
													</span>
												</span>
											}
										>
											<div className="relative">
												<span
													aria-hidden="true"
													className="pointer-events-none absolute inset-y-0 left-0 flex w-12 items-center justify-center border-r border-border/70 text-sm font-semibold text-muted-foreground"
												>
													+1
												</span>
												<Input
													id={id}
													name={field.name}
													type="tel"
													inputMode="tel"
													autoComplete="tel"
													value={field.state.value}
													onBlur={field.handleBlur}
													onChange={(event) =>
														field.handleChange(
															formatPhoneAsYouType(event.target.value, "US"),
														)
													}
													placeholder="(305) 555-1234"
													aria-invalid={Boolean(error)}
													aria-describedby={getDescribedBy(id, {
														error,
														description: true,
													})}
													className="h-12 rounded-xl border-border/80 bg-card pr-3.5 pl-14 text-base font-medium tabular-nums"
												/>
											</div>
										</DeliveryField>
									);
								}}
							</form.Field>

							<form.Field
								name="receiverPhone"
								validators={{
									onDynamic: ({ value }) => receiverPhoneValidator(value),
								}}
							>
								{(field) => {
									const error = getFieldError(field);
									const id = "delivery-receiver-phone";

									return (
										<DeliveryField
											id={id}
											label="Teléfono de quien recibe (Cuba)"
											error={error}
										>
											<div className="relative">
												<span
													aria-hidden="true"
													className="pointer-events-none absolute inset-y-0 left-0 flex w-12 items-center justify-center border-r border-border/70 text-sm font-semibold text-muted-foreground"
												>
													+53
												</span>
												<Input
													id={id}
													name={field.name}
													type="tel"
													inputMode="tel"
													autoComplete="tel-national"
													value={field.state.value}
													onBlur={field.handleBlur}
													onChange={(event) =>
														field.handleChange(
															formatPhoneAsYouType(event.target.value, "CU"),
														)
													}
													placeholder="5 5123456"
													aria-invalid={Boolean(error)}
													aria-describedby={getDescribedBy(id, { error })}
													className="h-12 rounded-xl border-border/80 bg-card pr-3.5 pl-14 text-base font-medium tabular-nums"
												/>
											</div>
										</DeliveryField>
									);
								}}
							</form.Field>

							<form.Field
								name="addressId"
								validators={{
									onDynamic: ({ value }) => deliveryLocationValidator(value),
								}}
							>
								{(field) => {
									const error = getFieldError(field);
									const id = "delivery-address";
									const selectedLocation = getDeliveryLocation(
										field.state.value,
									);

									return (
										<DeliveryField
											id={id}
											label="Lugar de entrega"
											error={error}
											description="Selecciona el lugar para calcular el costo de envío. El costo se agrega al resumen y al total del carrito."
											className="sm:col-span-2"
										>
											<Select
												value={field.state.value}
												onValueChange={(value) => {
													field.handleChange(value);
													setAddressId(value);
												}}
											>
												<SelectTrigger
													id={id}
													aria-invalid={Boolean(error)}
													aria-describedby={getDescribedBy(id, {
														error,
														description: true,
													})}
													className="h-12 w-full rounded-xl border-border/80 bg-card px-3.5 text-base data-[size=default]:h-12"
												>
													<SelectValue
														placeholder="Selecciona una dirección"
														className="min-w-0 flex-1"
													>
														{selectedLocation ? (
															<span className="flex min-w-0 flex-1 items-center justify-between gap-3">
																<span className="truncate font-medium">
																	{selectedLocation.name}
																</span>
																<span className="shrink-0 text-sm font-semibold text-primary tabular-nums">
																	{formatPrice(selectedLocation.price)}
																</span>
															</span>
														) : null}
													</SelectValue>
												</SelectTrigger>
												<SelectContent
													position="popper"
													sideOffset={6}
													className="max-h-80 rounded-xl"
												>
													<SelectGroup>
														{DELIVERY_LOCATIONS.map((location) => (
															<SelectItem
																key={location.id}
																value={location.id}
																textValue={`${location.name} — ${formatPrice(location.price)}`}
																className="min-h-11 rounded-lg py-2 pr-8 pl-3 text-sm"
															>
																<span className="flex w-full min-w-0 items-center justify-between gap-3">
																	<span className="min-w-0 leading-snug whitespace-normal">
																		{location.name}
																	</span>
																	<span className="shrink-0 text-xs font-semibold text-primary tabular-nums">
																		{formatPrice(location.price)}
																	</span>
																</span>
															</SelectItem>
														))}
													</SelectGroup>
												</SelectContent>
											</Select>
										</DeliveryField>
									);
								}}
							</form.Field>
						</div>

						<div className="flex flex-col gap-3 border-t border-border/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
							<div className="min-h-5">
								{isSaved ? (
									<output
										aria-live="polite"
										className="motion-fade flex items-center gap-1.5 text-sm font-medium text-primary"
									>
										<CheckCircle2
											className="size-4 shrink-0"
											aria-hidden="true"
										/>
										Datos guardados en este dispositivo.
									</output>
								) : (
									<p className="text-xs leading-relaxed text-muted-foreground">
										Se guardan solo en este dispositivo.
									</p>
								)}
							</div>
							<Button
								type="submit"
								size="lg"
								className="h-12 w-full rounded-full px-6 text-base shadow-md shadow-primary/20 active:scale-[0.99] sm:w-auto"
							>
								<Save data-icon="inline-start" aria-hidden="true" />
								Guardar datos
							</Button>
						</div>
					</form>
				</CardContent>
			</Card>
		</section>
	);
}
