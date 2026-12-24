import type { ReactNode } from "react";
import { Label } from "#/components/ui/label";
import { cn } from "#/lib/utils";

interface AdminFormFieldProps {
	id: string;
	label: string;
	error?: string;
	description?: string;
	children: ReactNode;
	className?: string;
}

export function AdminFormField({
	id,
	label,
	error,
	description,
	children,
	className,
}: AdminFormFieldProps) {
	return (
		<div className={cn("flex flex-col gap-1.5", className)}>
			<Label htmlFor={id}>{label}</Label>
			{children}
			{error ? (
				<p id={`${id}-error`} role="alert" className="text-sm text-destructive">
					{error}
				</p>
			) : description ? (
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

interface FormFieldLike {
	state: {
		meta: {
			errors: readonly unknown[];
		};
	};
}

export function getFieldError(field: FormFieldLike): string | undefined {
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
