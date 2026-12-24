---
name: SEO Expert Workflow
description: End-to-end white-hat SEO workflow for web apps, combining the installed SEO skill suite (seo, seo-audit, seo-technical, seo-content, seo-page, seo-schema, seo-sitemap, seo-images, seo-geo, seo-agentic, seo-ecommerce, seo-local, seo-backlinks, seo-google, seo-unlighthouse, etc.) with frontend and TanStack implementation skills and Context7 docs. Use for any SEO audit, technical SEO, on-page/content/E-E-A-T, structured data, sitemaps/robots, Core Web Vitals, AI search/GEO/AEO, image, backlink, local, ecommerce, programmatic, or SEO implementation task.
license: MIT
metadata:
  version: "1.0.0"
---

# SEO Expert Workflow

Use this skill for any task aimed at improving search visibility, search traffic quality, or AI/answer-engine discoverability for a web app. It is the project-preferred SEO orchestrator: it wraps the installed global `seo` suite and `seo-*` specialist skills, then connects findings to code implementation through `frontend`, `tanstack`, and `context7-mcp`.

## 1. Mandatory preflight

Before auditing or editing:

1. **Load the installed SEO suite and the specialists that match the task** (see `references/skill-routing.md`):
   - Load `seo` for full-site audits, cross-cutting strategy, multi-specialist orchestration, runtime checks via the `seo` tool, or when multiple SEO areas are involved.
   - Load specific `seo-*` skills directly for focused work (for example `seo-technical`, `seo-page`, `seo-schema`, `seo-sitemap`, `seo-geo`, `seo-ecommerce`, `seo-images`, `seo-content`, `seo-unlighthouse`).
   - Follow the loaded skill's guardrails and the 2026 rules in `references/implementation-playbook.md`.
2. **Load implementation skills when code changes are needed**:
   - `frontend` for UI, metadata, templates, and routing changes.
   - `tanstack` for route `head`, loaders, search params, server functions, dynamic sitemap/robots routes, and data fetching.
   - `context7-mcp` and Context7 MCP to verify exact TanStack Router/Start APIs before coding (for example route `head`, server routes, response helpers).
   - `browser` for rendered-page verification, screenshots, console, and network checks.
   - `shadcn` only if UI primitives are changed.
3. **Read project docs before editing**: `AGENTS.md`, `CONTEXT.md`, `DESIGN.md`, `frontend/README.md`, and `backend/README.md` when backend contracts matter.
4. **Respect the global `seo` suite**: do not duplicate or override its scripts with ad-hoc installs. Use its documented `seo` tool actions/scripts and specialist subagents when appropriate; if the runtime is not ready, report readiness and ask before setup unless setup was explicitly requested.

## 2. Operating principles

- **White-hat only:** no cloaking, doorway pages, PBNs/link schemes, hidden text, keyword stuffing, fake reviews/schema, or thin auto-generated pages designed only for crawlers.
- **User and answer first:** satisfy search intent, be accurate, and make content genuinely useful. Never promise rankings or traffic outcomes.
- **Evidence over assumptions:** base findings on crawled pages, rendered HTML, field/lab data, server responses, analytics, or clearly labelled hypotheses. State when data or credentials are missing.
- **Business context first:** detect site/business type and prioritize work by revenue/conversion impact, not only checklist volume.
- **Dependencies over volume:** report fewer, high-leverage changes in a coherent order. Every recommendation needs evidence, expected impact, effort, dependencies, and a verification signal.
- **Measure before and after:** capture a baseline when possible, verify code changes locally, and define what metric/check proves success or failure.

## 3. Workflow

### Phase 0 — Intake and baseline

Identify the site URL, environment (local/staging/production), business model, target markets/languages, priority pages, and available data sources (Search Console, GA4, Bing, CrUX, DataForSEO, Matomo, PostHog, Firecrawl). For an existing URL, note the current baseline before changes.

### Phase 1 — Discover evidence

- Crawl or map the site (use `seo-firecrawl` / Firecrawl MCP if available, otherwise Playwright/browser and direct HTTP requests).
- Inspect rendered HTML and raw server HTML for titles, meta descriptions, headings, canonicals, robots directives, hreflang, Open Graph/Twitter tags, JSON-LD, internal links, status codes, redirects, and pagination.
- Check `robots.txt`, XML sitemaps, `llms.txt` (if present), security headers, and crawl/index rules.
- Run Lighthouse/Unlighthouse or the global `seo` tooling where available; use field data when available and label lab-only findings.

### Phase 2 — Specialist audit

Use the global `seo` orchestrator for full audits, or load the most specific specialist skills for focused work. For Los Varela-like storefronts, cover at least:

- **Technical SEO:** crawlability, indexability, canonicals, robots, redirects, status codes, rendering, JS hydration, URL structure, facets/search params, pagination, sitemaps, security, mobile and CWV.
- **On-page/SXO:** title/meta quality, search intent match, heading hierarchy, internal linking, anchor text, SERP layout/page-type fit, conversion and UX signals.
- **Content/E-E-A-T:** unique value, first-hand experience, expertise, author/trust signals, freshness, thin/duplicate content, AI-answer citability.
- **Structured data:** Schema.org JSON-LD validity, visible-content alignment, rich-result eligibility, Product/Offer/Breadcrumb/Organization/Article/QAPage as applicable, deprecated schema handling.
- **Performance/Core Web Vitals:** LCP, INP (never FID), CLS, TTFB, render-blocking assets, image/font optimization, hydration and main-thread work.
- **AI search/GEO and agent readiness:** AI Overviews/ChatGPT/Perplexity citation readiness, entity clarity, crawler access, Markdown/structured discovery, accessibility tree, WebMCP when relevant.
- **E-commerce:** product/category indexability, product schema and feed quality, variants, reviews, internal search/facets, marketplace signals, duplicate descriptions.
- **Local/programmatic/backlinks/analytics:** only when applicable to the site; avoid manufacturing location pages, spam links, or unverified claims.

### Phase 3 — Synthesize and prioritize

Do not deliver a raw tool dump. Produce a unified report with:

- A concise executive summary and **SEO Health Score (0–100)** using the global `seo` scorecard when available (technical, content, on-page, schema, performance, AI readiness, images).
- Prioritized issues/recommendations in **Critical / High / Medium / Low**, each with evidence, affected URLs/templates, impact, effort, dependencies, owner, and verification metric.
- A sequenced roadmap (quick wins first, then structural/template fixes, then content/authority work) and explicit unknowns that need credentials or user input.

### Phase 4 — Implement in the codebase

When applying fixes to this repository, use `frontend` + `tanstack` + Context7 and follow `references/implementation-playbook.md`. Typical implementation areas:

- Route metadata and canonical/OG/Twitter tags via TanStack Router/Start route `head` APIs (confirm current API with Context7).
- Dynamic product/category metadata and JSON-LD from loaders/server functions with Zod validation and no hardcoded production URLs.
- Crawlable internal links with TanStack Router `<Link>`, semantic HTML, Spanish (Mexico) copy, accessible images, and correct heading structure.
- Dynamic `robots.txt` and `sitemap.xml` server routes using configured site URL; exclude non-canonical/private/cart/search-fragment URLs.
- Image optimization, Core Web Vitals improvements, code splitting, SSR/Query prefetching, and font/image dimension stability.
- Analytics/measurement hooks only when credentials/config are explicitly provided.

Validate library-specific APIs and current framework behavior with Context7 before editing; never guess TanStack or schema APIs.

### Phase 5 — Verify, measure, and report

- Run `bun run check` and `bun run build` from `frontend/` (plus tests if present).
- Start the app and verify with `browser` / Playwright MCP: status codes, rendered DOM head, titles/descriptions, canonicals, robots meta, JSON-LD parseability, headings, links, images, mobile/desktop, console/network errors.
- Fetch `robots.txt` and `sitemap.xml`; validate XML/schema and ensure listed URLs return 200 and canonicalize correctly.
- Run Lighthouse/Unlighthouse when available; distinguish lab vs field data.
- Capture or update an SEO drift baseline when available (`seo-drift`); state post-deploy checks (Search Console validation/indexing) that require external accounts/time.
- Report: skills/tools used, score, prioritized findings, code changes, verification evidence, and unresolved limitations. Never claim guaranteed rankings.

## 4. Non-negotiable 2026 guardrails

- Core Web Vitals use **INP**, never FID; report LCP, CLS, and INP with lab/field source.
- **HowTo schema is deprecated** — do not recommend or generate it.
- **FAQPage rich results were retired by Google for all sites on May 7, 2026** — flag existing FAQPage as informational, do not remove it solely for that reason, do not claim AI citation benefit, and do not recommend new FAQPage for Google SERP benefit; use `QAPage` for genuine user Q&A.
- Never fabricate reviews, prices, availability, author credentials, business addresses, phone numbers, or schema properties not visible on the page. For Los Varela, **confirm currency before adding `priceCurrency`** to Offer schema.
- Respect `robots.txt`; never suggest bypassing site owner crawl controls or cloaking content to crawlers.
- Thin/duplicate content and high-volume programmatic/location pages must pass the global `seo` quality gates before recommendation; avoid index bloat.
- Distinguish verified facts from hypotheses and static source inspection from runtime/hands-on testing.

## References

- [`references/skill-routing.md`](references/skill-routing.md) — installed SEO and related skills, exact triggers, and orchestration rules.
- [`references/implementation-playbook.md`](references/implementation-playbook.md) — detailed audit checklist, 2026 guardrails, and Los Varela/TanStack Start implementation map.
