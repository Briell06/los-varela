import type { Product } from "./api/schemas";

export const SITE_NAME = "Los Varela";
export const SITE_LOCALE = "es_MX";
export const SITE_DESCRIPTION =
	"Los Varela: productos prácticos y duraderos para tu hogar y tu rutina.";
export const DEFAULT_OG_IMAGE_PATH = "/hero-image.jpg";
export const DEFAULT_OG_IMAGE_ALT =
	"Pasillo de la tienda Los Varela con su letrero de bienvenida";

const DEFAULT_SITE_URL = "http://localhost:3000";
const DEFAULT_API_BASE_URL = "http://localhost:8000";

export function getSiteUrl() {
	const configuredUrl = import.meta.env.VITE_SITE_URL?.trim();
	return (configuredUrl || DEFAULT_SITE_URL).replace(/\/+$/, "");
}

export function getApiOrigin() {
	const configuredUrl =
		import.meta.env.VITE_API_BASE_URL?.trim() || DEFAULT_API_BASE_URL;

	try {
		return new URL(configuredUrl).origin;
	} catch {
		return null;
	}
}

function getWhatsAppContactPhone() {
	const digits = import.meta.env.VITE_WHATSAPP_PHONE_NUMBER?.replace(/\D/g, "");
	if (!digits) {
		return null;
	}

	const normalized = digits.startsWith("00") ? digits.slice(2) : digits;
	return normalized.length >= 8 && normalized.length <= 15
		? `+${normalized}`
		: null;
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

export function buildPageTitle(title: string, maxLength = 60) {
	const suffix = ` | ${SITE_NAME}`;
	const fullTitle = `${normalizeSeoText(title)}${suffix}`;

	if (fullTitle.length <= maxLength) {
		return fullTitle;
	}

	const availableTitleLength = maxLength - suffix.length;
	if (availableTitleLength <= 1) {
		return fullTitle.slice(0, maxLength);
	}

	return `${truncateSeoText(title, availableTitleLength)}${suffix}`;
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
	product?: {
		price: number;
		currency?: string;
		availability?: string;
	};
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
	product,
}: SeoMetaOptions) {
	const url = absoluteUrl(path);
	const imageUrl = absoluteUrl(image);
	const socialDescription = truncateSeoText(description);

	const meta: Array<Record<string, string>> = [
		{ title },
		{ name: "description", content: socialDescription },
		{
			name: "robots",
			content: robots ?? "index, follow, max-image-preview:large",
		},
	];

	meta.push(
		{ property: "og:title", content: title },
		{ property: "og:description", content: socialDescription },
		{ property: "og:url", content: url },
		{ property: "og:site_name", content: SITE_NAME },
		{ property: "og:type", content: type },
		{ property: "og:locale", content: SITE_LOCALE },
		{ property: "og:image", content: imageUrl },
	);

	if (product) {
		meta.push(
			{
				property: "product:price:amount",
				content: product.price.toFixed(2),
			},
			{
				property: "product:price:currency",
				content: product.currency ?? "USD",
			},
			{
				property: "product:availability",
				content: product.availability ?? "in stock",
			},
		);
	}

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
	const contactPhone = getWhatsAppContactPhone();

	return {
		"@context": "https://schema.org",
		"@graph": [
			{
				"@type": "Organization",
				"@id": organizationId,
				name: SITE_NAME,
				url: siteUrl,
				description: SITE_DESCRIPTION,
				logo: {
					"@type": "ImageObject",
					url: absoluteUrl("/logo.jpg"),
					width: 639,
					height: 614,
				},
				...(contactPhone
					? {
							contactPoint: {
								"@type": "ContactPoint",
								telephone: contactPhone,
								contactType: "customer service",
								availableLanguage: ["es-MX"],
							},
						}
					: {}),
			},
			{
				"@type": "WebSite",
				"@id": websiteId,
				name: SITE_NAME,
				url: siteUrl,
				description: SITE_DESCRIPTION,
				inLanguage: "es-MX",
				publisher: { "@id": organizationId },
				potentialAction: {
					"@type": "SearchAction",
					target: {
						"@type": "EntryPoint",
						urlTemplate: `${siteUrl}/productos?search={search_term_string}`,
					},
					"query-input": "required name=search_term_string",
				},
			},
		],
	};
}

interface WebPageJsonLdOptions {
	name: string;
	description: string;
	path: string;
	image?: string;
}

export function buildWebPageJsonLd({
	name,
	description,
	path,
	image,
}: WebPageJsonLdOptions) {
	const pageUrl = absoluteUrl(path);
	const siteUrl = getSiteUrl();
	const imageUrl = image ? absoluteUrl(image) : null;

	return {
		"@context": "https://schema.org",
		"@type": "WebPage",
		"@id": `${pageUrl}#webpage`,
		url: pageUrl,
		name,
		description,
		inLanguage: "es-MX",
		isPartOf: { "@id": `${siteUrl}/#website` },
		about: { "@id": `${siteUrl}/#organization` },
		...(imageUrl
			? {
					primaryImageOfPage: {
						"@type": "ImageObject",
						url: imageUrl,
					},
				}
			: {}),
	};
}

export interface BreadcrumbItem {
	name: string;
	path: string;
}

function buildBreadcrumbList(items: BreadcrumbItem[]) {
	return {
		"@type": "BreadcrumbList",
		itemListElement: items.map((item, index) => ({
			"@type": "ListItem",
			position: index + 1,
			name: item.name,
			item: absoluteUrl(item.path),
		})),
	};
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]) {
	return {
		"@context": "https://schema.org",
		...buildBreadcrumbList(items),
	};
}

export interface CollectionPageItem {
	id: string;
	title: string;
	slug?: string;
}

interface CollectionPageJsonLdOptions {
	name: string;
	description: string;
	path: string;
	breadcrumbs: BreadcrumbItem[];
	items?: CollectionPageItem[];
}

export function buildCollectionPageJsonLd({
	name,
	description,
	path,
	breadcrumbs,
	items = [],
}: CollectionPageJsonLdOptions) {
	const pageUrl = absoluteUrl(path);
	const websiteId = `${getSiteUrl()}/#website`;
	const pageId = `${pageUrl}#webpage`;
	const breadcrumbId = `${pageUrl}#breadcrumb`;
	const itemListId = `${pageUrl}#itemlist`;

	const graph: Array<Record<string, unknown>> = [
		{
			"@type": "CollectionPage",
			"@id": pageId,
			url: pageUrl,
			name,
			description,
			inLanguage: "es-MX",
			isPartOf: { "@id": websiteId },
			breadcrumb: { "@id": breadcrumbId },
			...(items.length > 0 ? { mainEntity: { "@id": itemListId } } : {}),
		},
		{
			...buildBreadcrumbList(breadcrumbs),
			"@id": breadcrumbId,
		},
	];

	if (items.length > 0) {
		graph.push({
			"@type": "ItemList",
			"@id": itemListId,
			name,
			numberOfItems: items.length,
			itemListElement: items.map((item, index) => ({
				"@type": "ListItem",
				position: index + 1,
				name: item.title,
				url: absoluteUrl(`/productos/${item.slug ?? item.id}`),
			})),
		});
	}

	return {
		"@context": "https://schema.org",
		"@graph": graph,
	};
}

export function buildProductJsonLd(product: Product) {
	const productUrl = absoluteUrl(`/productos/${product.slug}`);
	const siteUrl = getSiteUrl();

	return {
		"@context": "https://schema.org",
		"@type": "Product",
		"@id": `${productUrl}#product`,
		name: product.title,
		description: normalizeSeoText(product.description),
		image: [absoluteUrl(product.image)],
		category: product.category,
		sku: product.slug,
		productID: product.id,
		url: productUrl,
		mainEntityOfPage: productUrl,
		offers: {
			"@type": "Offer",
			url: productUrl,
			price: product.price.toFixed(2),
			priceCurrency: "USD",
			availability: "https://schema.org/InStock",
			seller: {
				"@type": "Organization",
				"@id": `${siteUrl}/#organization`,
				name: SITE_NAME,
				url: siteUrl,
			},
		},
	};
}

export function buildProductBreadcrumbJsonLd(product: Product) {
	return buildBreadcrumbJsonLd([
		{ name: "Inicio", path: "/" },
		{ name: "Productos", path: "/productos" },
		{ name: product.title, path: `/productos/${product.slug}` },
	]);
}
