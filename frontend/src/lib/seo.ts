import type { Product } from "./api/schemas";

export const SITE_NAME = "Los Varela";
export const SITE_LOCALE = "es_MX";
export const DEFAULT_OG_IMAGE_PATH = "/hero-image.jpg";
export const DEFAULT_OG_IMAGE_ALT =
	"Pasillo de la tienda Los Varela con su letrero de bienvenida";

const DEFAULT_SITE_URL = "http://localhost:3000";

export function getSiteUrl() {
	const configuredUrl = import.meta.env.VITE_SITE_URL?.trim();
	return (configuredUrl || DEFAULT_SITE_URL).replace(/\/+$/, "");
}

export function absoluteUrl(path: string) {
	if (/^https?:\/\//i.test(path)) {
		return path;
	}

	return `${getSiteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

export function normalizeSeoText(value: string) {
	return value.replace(/\s+/g, " ").trim();
}

export function truncateSeoText(value: string, maxLength = 160) {
	const normalized = normalizeSeoText(value);
	if (normalized.length <= maxLength) {
		return normalized;
	}

	const truncated = normalized.slice(0, maxLength - 1);
	const lastSpace = truncated.lastIndexOf(" ");
	const cut =
		lastSpace > maxLength * 0.6 ? truncated.slice(0, lastSpace) : truncated;

	return `${cut.trimEnd()}…`;
}

interface SeoMetaOptions {
	title: string;
	description: string;
	path: string;
	image?: string;
	imageAlt?: string;
	imageWidth?: number;
	imageHeight?: number;
	type?: "website" | "product";
	robots?: string;
	canonical?: boolean;
}

export function buildSeoMeta({
	title,
	description,
	path,
	image = DEFAULT_OG_IMAGE_PATH,
	imageAlt,
	imageWidth,
	imageHeight,
	type = "website",
	robots,
	canonical = true,
}: SeoMetaOptions) {
	const url = absoluteUrl(path);
	const imageUrl = absoluteUrl(image);
	const socialDescription = truncateSeoText(description);

	const meta: Array<Record<string, string>> = [
		{ title },
		{ name: "description", content: socialDescription },
	];

	if (robots) {
		meta.push({ name: "robots", content: robots });
	}

	meta.push(
		{ property: "og:title", content: title },
		{ property: "og:description", content: socialDescription },
		{ property: "og:url", content: url },
		{ property: "og:site_name", content: SITE_NAME },
		{ property: "og:type", content: type },
		{ property: "og:locale", content: SITE_LOCALE },
		{ property: "og:image", content: imageUrl },
	);

	if (imageAlt) {
		meta.push({ property: "og:image:alt", content: imageAlt });
	}
	if (imageWidth) {
		meta.push({ property: "og:image:width", content: String(imageWidth) });
	}
	if (imageHeight) {
		meta.push({ property: "og:image:height", content: String(imageHeight) });
	}

	meta.push(
		{ name: "twitter:card", content: "summary_large_image" },
		{ name: "twitter:title", content: title },
		{ name: "twitter:description", content: socialDescription },
		{ name: "twitter:image", content: imageUrl },
	);

	if (imageAlt) {
		meta.push({ name: "twitter:image:alt", content: imageAlt });
	}

	const links: Array<{ rel: string; href: string }> = [];
	if (canonical) {
		links.push({ rel: "canonical", href: url });
	}

	return { meta, links };
}

export function jsonLdScript(data: unknown) {
	return {
		type: "application/ld+json",
		children: JSON.stringify(data),
	};
}

export function buildSiteJsonLd() {
	const siteUrl = getSiteUrl();
	const organizationId = `${siteUrl}/#organization`;
	const websiteId = `${siteUrl}/#website`;

	return {
		"@context": "https://schema.org",
		"@graph": [
			{
				"@type": "Organization",
				"@id": organizationId,
				name: SITE_NAME,
				url: siteUrl,
				logo: {
					"@type": "ImageObject",
					url: absoluteUrl("/logo.jpg"),
					width: 639,
					height: 614,
				},
			},
			{
				"@type": "WebSite",
				"@id": websiteId,
				name: SITE_NAME,
				url: siteUrl,
				inLanguage: "es-MX",
				publisher: { "@id": organizationId },
			},
		],
	};
}

export function buildProductJsonLd(product: Product) {
	const productUrl = absoluteUrl(`/productos/${product.id}`);

	return {
		"@context": "https://schema.org",
		"@type": "Product",
		"@id": `${productUrl}#product`,
		name: product.title,
		description: normalizeSeoText(product.description),
		image: [absoluteUrl(product.image)],
		category: product.category,
		sku: product.id,
		url: productUrl,
		offers: {
			"@type": "Offer",
			url: productUrl,
			price: product.price.toFixed(2),
			priceCurrency: "USD",
			availability: "https://schema.org/InStock",
			seller: {
				"@type": "Organization",
				name: SITE_NAME,
				url: getSiteUrl(),
			},
		},
	};
}

export function buildProductBreadcrumbJsonLd(product: Product) {
	const productUrl = absoluteUrl(`/productos/${product.id}`);

	return {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: [
			{
				"@type": "ListItem",
				position: 1,
				name: "Inicio",
				item: absoluteUrl("/"),
			},
			{
				"@type": "ListItem",
				position: 2,
				name: "Productos",
				item: absoluteUrl("/productos"),
			},
			{
				"@type": "ListItem",
				position: 3,
				name: product.title,
				item: productUrl,
			},
		],
	};
}
