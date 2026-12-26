import type { z } from "zod";

const DEFAULT_API_BASE_URL = "http://localhost:8000";

export function getApiBaseUrl(): string {
	const configuredUrl = import.meta.env.VITE_API_BASE_URL?.trim();
	return (configuredUrl || DEFAULT_API_BASE_URL).replace(/\/+$/, "");
}

export class ApiError extends Error {
	readonly status: number;
	readonly details: unknown;

	constructor(message: string, status: number, details?: unknown) {
		super(message);
		this.name = "ApiError";
		this.status = status;
		this.details = details;
	}
}

type QueryParamScalar = string | number | boolean;

export type QueryParams = Record<
	string,
	QueryParamScalar | null | undefined | readonly QueryParamScalar[]
>;

export function buildQueryString(params: QueryParams = {}): string {
	const searchParams = new URLSearchParams();

	for (const [key, value] of Object.entries(params)) {
		if (value === null || value === undefined || value === "") {
			continue;
		}

		if (Array.isArray(value)) {
			const values = value.filter(
				(item) => item !== null && item !== undefined && item !== "",
			);
			if (values.length > 0) {
				searchParams.set(key, values.map(String).join(","));
			}
			continue;
		}

		searchParams.set(key, String(value));
	}

	const query = searchParams.toString();
	return query ? `?${query}` : "";
}

function buildUrl(path: string, params?: QueryParams): string {
	const normalizedPath = path.startsWith("/") ? path : `/${path}`;
	return `${getApiBaseUrl()}${normalizedPath}${buildQueryString(params)}`;
}

async function readResponseBody(response: Response): Promise<unknown> {
	const text = await response.text();
	if (!text) {
		return undefined;
	}

	try {
		return JSON.parse(text);
	} catch {
		return text;
	}
}

function extractErrorMessage(details: unknown): string | null {
	if (typeof details === "string" && details.trim()) {
		return details;
	}

	if (details && typeof details === "object") {
		const record = details as Record<string, unknown>;
		if (typeof record.detail === "string" && record.detail.trim()) {
			return record.detail;
		}

		for (const value of Object.values(record)) {
			if (typeof value === "string" && value.trim()) {
				return value;
			}
			if (
				Array.isArray(value) &&
				typeof value[0] === "string" &&
				value[0].trim()
			) {
				return value[0];
			}
		}
	}

	return null;
}

interface RequestOptions {
	params?: QueryParams;
	signal?: AbortSignal;
	body?: FormData | Record<string, unknown>;
	headers?: Record<string, string>;
}

async function performRequest(
	path: string,
	method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE",
	{ params, signal, body, headers: extraHeaders }: RequestOptions = {},
): Promise<Response> {
	const headers = new Headers({ Accept: "application/json" });

	for (const [key, value] of Object.entries(extraHeaders ?? {})) {
		headers.set(key, value);
	}

	let requestBody: BodyInit | undefined;

	if (body instanceof FormData) {
		requestBody = body;
	} else if (body !== undefined) {
		headers.set("Content-Type", "application/json");
		requestBody = JSON.stringify(body);
	}

	let response: Response;
	try {
		response = await fetch(buildUrl(path, params), {
			method,
			headers,
			body: requestBody,
			signal,
		});
	} catch (error) {
		if (error instanceof DOMException && error.name === "AbortError") {
			throw error;
		}
		throw new ApiError("No se pudo conectar con el servidor.", 0, error);
	}

	if (!response.ok) {
		const details = await readResponseBody(response);
		const message =
			extractErrorMessage(details) ??
			`Error del servidor (${response.status}).`;
		throw new ApiError(message, response.status, details);
	}

	return response;
}

async function parseResponse<TSchema extends z.ZodType>(
	response: Response,
	schema: TSchema,
): Promise<z.output<TSchema>> {
	let payload: unknown;
	try {
		payload = await response.json();
	} catch (error) {
		throw new ApiError(
			"La respuesta del servidor no es un JSON válido.",
			response.status,
			error,
		);
	}

	const parsed = schema.safeParse(payload);
	if (!parsed.success) {
		throw new ApiError(
			"La respuesta del servidor no tiene el formato esperado.",
			response.status,
			parsed.error,
		);
	}

	return parsed.data;
}

interface ApiGetOptions<TSchema extends z.ZodType> {
	schema: TSchema;
	params?: QueryParams;
	signal?: AbortSignal;
	headers?: Record<string, string>;
}

export async function apiGet<TSchema extends z.ZodType>(
	path: string,
	{ schema, params, signal, headers }: ApiGetOptions<TSchema>,
): Promise<z.output<TSchema>> {
	const response = await performRequest(path, "GET", {
		params,
		signal,
		headers,
	});
	return parseResponse(response, schema);
}

interface ApiSendOptions<TSchema extends z.ZodType> extends RequestOptions {
	method: "POST" | "PATCH" | "PUT";
	schema: TSchema;
}

export async function apiSend<TSchema extends z.ZodType>(
	path: string,
	{ method, schema, params, signal, body, headers }: ApiSendOptions<TSchema>,
): Promise<z.output<TSchema>> {
	const response = await performRequest(path, method, {
		params,
		signal,
		body,
		headers,
	});
	return parseResponse(response, schema);
}

export async function apiDelete(
	path: string,
	{
		params,
		signal,
		headers,
	}: Pick<RequestOptions, "params" | "signal" | "headers"> = {},
): Promise<void> {
	await performRequest(path, "DELETE", { params, signal, headers });
}
