# SEO Implementation Playbook

Detailed guardrails and implementation map for web-app SEO in this repository.

## 1. Audit checklist by domain

### Crawlability and indexability
- `robots.txt` valid, intentionally scoped, references sitemap; test important URLs against it.
- XML sitemap reachable, XML-valid, only canonical indexable 200 URLs; no redirects/noindex/404s/private URLs.
- Canonical tags self-referencing on indexable pages, absolute HTTPS URLs, consistent host/trailing-slash policy.
- No accidental `noindex`, `nofollow`, `X-Robots-Tag`, auth walls, or crawl traps; verify rendered vs raw HTML.
- Status codes: 200 for live pages, 301 for permanent moves, 404/410 for gone content; no redirect chains/loops.
- JavaScript rendering: primary content, links, titles, descriptions, canonicals, and JSON-LD present in server HTML or reliably rendered and indexable.
- Facets/search params/pagination have an intentional crawl and canonical/noindex strategy; avoid duplicate variants and infinite spaces.
- `llms.txt` and agent-discovery files only when relevant; they are optional and do not replace standard SEO crawl/index fundamentals.

### On-page and search experience
- Unique, descriptive title tags and meta descriptions aligned to intent and page purpose; avoid truncation/keyword stuffing.
- One clear H1 matching the page topic, logical H2/H3 hierarchy, descriptive internal link anchor text.
- Search intent and SERP page-type match (SXO): content format, depth, freshness, and conversion path satisfy the query.
- Internal linking connects products/categories/content hubs with crawlable `<a>`/framework `Link` elements.
- Semantic HTML, accessible names, focus states, alt text, and readable mobile-first layouts.

### Content and E-E-A-T
- First-hand experience, expertise, author/trust signals, sources, and accurate freshness dates where applicable.
- Thin/duplicate content fixes: unique product/category copy, not copied manufacturer text; no index bloat.
- Readability and answer-first passages that are genuinely useful to users; clean AI-typical filler if editing drafts.
- Accuracy and claim verification; never invent policies, credentials, reviews, or business details.

### Structured data
- JSON-LD valid, visible-content aligned, and limited to truthful properties.
- E-commerce: `Product` + `Offer`/`AggregateOffer` with confirmed price/currency/availability, `BreadcrumbList`, `Organization`, category collections where appropriate.
- Articles/publishers: `Article`/`NewsArticle`, author/publisher, dates, and breadcrumbs when applicable.
- Q&A: `QAPage` for genuine user Q&A; avoid deprecated HowTo; treat legacy FAQPage as informational only (rich results retired May 7, 2026).
- Validate JSON parsing and schema shape; check rendered URL in Rich Results Test after deployment.

### Performance and Core Web Vitals
- Measure field (CrUX/RUM) and lab (Lighthouse/Unlighthouse) separately; label source.
- Optimize LCP: server-render hero content, preload/priority for LCP image/font, correct dimensions, avoid lazy-loading above-the-fold hero.
- Optimize INP (never report FID): reduce client JS, hydration cost, long tasks, heavy event handlers, and unnecessary third-party scripts.
- Optimize CLS/TTFB: reserve media dimensions, stabilize fonts, cache/CDN, minimize blocking CSS/JS.
- Use modern image formats/sizes (WebP/AVIF, responsive `srcset`/`sizes`), lazy-load below-the-fold media, explicit width/height.

### AI search, GEO, and agent readiness
- Clear entities, answer-first structure, citations/sources, and unique first-hand value improve AI answer citability.
- Ensure crawler access policy intentionally includes/excludes AI crawlers; do not promise inclusion in AI answers.
- Optional agent readiness: accessibility tree, `llms.txt`, Markdown delivery, `/.well-known` discovery, `ai-catalog.json`, WebMCP tools when relevant.

### Local, ecommerce, programmatic, authority, analytics
- Local: only with verified business profile/NAP/service areas/reviews; avoid fabricated location pages.
- Ecommerce: product/category indexability, variants, reviews, Merchant/Shopping feed, marketplace signals, keyword gaps.
- Programmatic: template uniqueness/value thresholds, URL patterns, index-bloat controls; apply global `seo` quality gates for location pages (60%+ unique at 30+, hard stop justification at 50+).
- Backlinks: white-hat acquisition, toxic/anchor review, competitor gaps; never buy links or participate in link schemes.
- Analytics: use GSC/GA4/Bing/CrUX/Matomo/PostHog/DataForSEO only when available; preserve user privacy and project config.

## 2. Severity and scoring

Use the global `seo` scorecard when loaded (weights: technical 22%, content 23%, on-page 20%, schema 10%, performance 10%, AI readiness 10%, images 5%). Every finding/recommendation includes:

- Evidence (URL, rendered/client/server output, tool, or field/lab metric).
- Priority: Critical (blocks index/renders/penalties), High (major ranking/conversion impact), Medium (optimization opportunity), Low (incremental).
- Effort, dependencies/unblock relationships, and verification signal.

## 3. Los Varela / TanStack Start implementation map

Before editing, load `tanstack`, `frontend`, and `context7-mcp`; verify exact TanStack Router/Start APIs with Context7. Read route files before changing metadata.

### Route metadata
- Root document head/meta lives in `frontend/src/routes/__root.tsx` and root document/shell components.
- Route-specific `head` options live in route files such as `src/routes/productos.tsx` and `src/routes/productos_.$productId.tsx`; verify the current `head` return shape with Context7.
- Add unique title/description, canonical link, Open Graph/Twitter metadata per indexable page template; keep Spanish (Mexico) copy and `lang="es-MX"` HTML when appropriate.
- Dynamic product/category pages should derive metadata from loader/server data; ensure metadata is present in SSR HTML.

### Sitemaps and robots
- Implement `robots.txt` and dynamic `sitemap.xml` with a server route/handler only after verifying the TanStack Start server-route API in Context7.
- Use a configurable site origin (environment variable) for canonical/sitemap/OG URLs; never hard-code production URLs.
- Include canonical product/category/home pages; exclude cart, account, API, filtered/search duplicates unless intentionally indexable.
- Test status 200, `Content-Type`, XML validity, and that listed URLs return 200 and self-canonical.

### Product/category structured data
- Add truthful `Product`/`Offer`/`BreadcrumbList`/`Organization` JSON-LD once visible fields (title, description, image, price, availability/currency) are confirmed.
- **Do not guess currency** or availability; ask/confirm before emitting `priceCurrency` or offer availability.
- Validate JSON-LD parses and matches visible content; avoid fake review/rating markup.

### Facets, search params, pagination, and index bloat
- `/productos` accepts filters/search params; define which combinations are indexable. Usually canonicalize filtered/sorted/search variants to the main category URL and prevent crawl traps; document the chosen policy.
- Ensure useful pagination is crawlable with real links or complete sitemap coverage; avoid canonicalizing every paginated page to page 1.
- `/carrito` and other private/transactional views should generally not be indexed; verify with meta robots and headers.
- Infinite scroll must not hide product URLs from crawlers; keep product detail links in HTML and sitemap.

### Performance, layout, and images
- Use the existing SSR Query/loader prefetching; avoid client-only data fetches for primary content.
- Optimize LCP hero/product imagery, reserve dimensions, use responsive sizes/formats, and avoid lazy-loading above-the-fold hero images.
- Keep mobile-first navigation and layout stable; avoid CLS from images, fonts, or async UI; minimize client JS for INP.
- Preserve accessible labels, alt text, semantic headings, and Spanish copy.

### Verification commands and checks

Run from `frontend/`:

```bash
bun run check
bun run build
```

Then run the app and verify with `browser` / Playwright MCP or curl:

- Rendered and raw HTML contain expected title, description, canonical, robots meta, OG/Twitter tags, and JSON-LD.
- Internal `Link` navigation works without full reload; crawlers can discover product/category URLs.
- `robots.txt` and `sitemap.xml` return 200 with valid content; listed URLs are live and canonical.
- Mobile and desktop views have no console errors, failed requests, layout shifts, or broken images.
- Lighthouse/Unlighthouse scores distinguish lab vs field; record before/after baseline where possible.
- Report external post-deploy checks (GSC indexing/validation, Rich Results Test, field CWV) that cannot be completed locally.

## 4. Anti-patterns to reject

- Keyword stuffing, hidden text, cloaking, doorway pages, expired-domain/PBN networks, paid link schemes.
- Fake reviews, ratings, author credentials, business addresses, phone numbers, schema, or availability.
- Deprecated HowTo markup; new FAQPage markup recommended for Google rich results; use of FID in 2026 reports.
- Indexing every filter/sort/search URL, thin programmatic pages, or duplicated product descriptions.
- Recommending thousands of words as a ranking proxy, or "fixing" content without checking intent/SERP fit.
- Guaranteeing rankings, traffic, or AI citations; claiming a site is "fixed" without verification evidence.
