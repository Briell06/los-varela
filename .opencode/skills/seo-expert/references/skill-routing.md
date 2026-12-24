# SEO Skill Routing

Load only the skills that match the task, using exact IDs. Keep the global `seo` skill as the underlying suite; `seo-expert` is the project-preferred orchestrator for web-app SEO work.

## Core orchestrator

| Skill ID | Load when |
| --- | --- |
| `seo` | Full-site audits, multi-area SEO projects, SEO Health Score + parallel specialist orchestration, or when running the bundled `seo` tool scripts (`doctor`, `run`, update ledger, reports). Follow its runtime and quality-gate instructions. |
| `seo-expert` | This skill — all SEO work in this repository; it routes to the installed SEO specialists and connects findings to frontend/TanStack implementation. |

## Installed SEO specialists

| Skill ID | Load when |
| --- | --- |
| `seo-audit` | Full-site scored, prioritized SEO audit report. |
| `seo-page` | Deep single-URL/page review across on-page, content, metadata, schema, images, and performance. |
| `seo-technical` | Crawlability, indexability, security, URL structure, mobile, CWV, rendering, IndexNow, technical audit. |
| `seo-content` | Usefulness, E-E-A-T, readability, thinness, AI citation readiness, draft cleanup. |
| `seo-schema` | Detect, validate, or generate Schema.org JSON-LD for a page/entity. |
| `seo-sitemap` | Analyze, validate, or generate XML sitemaps. |
| `seo-images` | Image SEO: alt text, formats, responsive images, lazy loading, CLS, file optimization, image SERP. |
| `seo-geo` | AI Overviews, ChatGPT, Perplexity, Gemini, answer-engine citability, GEO. |
| `seo-agentic` | Agent readiness, Lighthouse Agentic Browsing, accessibility tree, AI crawler access, `llms.txt`, Markdown delivery, `ai-catalog.json`, WebMCP. |
| `seo-sxo` | Search experience/intent mismatch diagnosis, SERP page-type and persona fit. |
| `seo-plan` | SEO strategy, roadmap, keyword/content planning, information architecture. |
| `seo-cluster` | Keyword clustering, topic clusters, hub-and-spoke internal-link architecture. |
| `seo-content-brief` | Writer-ready SEO content brief with keywords, outline, and internal links. |
| `seo-programmatic` | Programmatic pages at scale, templates, URL patterns, thin-content/index-bloat safeguards. |
| `seo-competitor-pages` | Comparison and alternatives pages, feature matrices, schema. |
| `seo-ecommerce` | Product/category pages, Product schema, Shopping/marketplace visibility, catalogue SEO. |
| `seo-local` | Local SEO: Google Business Profile, NAP, citations, reviews, local schema, location pages. |
| `seo-maps` | Map-pack/geo-grid tracking, GBP audit, review intelligence, competitor radius mapping. |
| `seo-hreflang` | International/multilingual SEO and hreflang validation/generation. |
| `seo-backlinks` | Backlink profile, anchors, toxic signals, competitors, disavow candidates. |
| `seo-drift` | Capture/compare SEO baselines, detect regressions, monitor SEO changes. |
| `seo-publish` | Place an existing article into a Git-backed site and prepare a PR (MDX/Markdown). |
| `seo-shopify` | Shopify storefront crawl/audit when the project is explicitly Shopify. |
| `seo-unlighthouse` | Multi-page Lighthouse audit via Unlighthouse. |
| `seo-image-gen` | Generate SEO assets such as OG/social images, hero images, schema images. |
| `seo-flow` | Evidence-led FLOW framework prompts (Find → Leverage → Optimize → Win). |
| `seo-bing` | Bing Webmaster Tools + IndexNow workflows. |
| `seo-google` | Search Console, PageSpeed Insights, CrUX, Indexing API, GA4 organic data. |
| `seo-matomo` | Matomo reporting for organic/search analytics. |
| `seo-posthog` | PostHog analytics for organic/search insights. |
| `seo-dataforseo` | Live SERP, keyword, backlink, and domain data through DataForSEO MCP. |
| `seo-firecrawl` | Full-site crawling, mapping, scraping, JS rendering, broken links. |
| `seo-competitor-pages`, `seo-programmatic`, `seo-content-brief`, `seo-cluster` | Content growth programs when relevant. |

## Related implementation and verification skills

| Skill ID | Load when |
| --- | --- |
| `frontend` | Implementing metadata, templates, UI, or layout changes; it composes `ui-ux-pro-max`, `frontend-design`, `react-best-practices`. |
| `tanstack` | Route `head`/metadata, `Link`, loaders, search params, server functions, dynamic sitemap/robots routes, and data fetching. |
| `context7-mcp` | Verify TanStack Router/Start, schema/header libraries, or any API details with current docs before coding. |
| `browser` | Browser/Playwright verification: rendered head, JSON-LD, links, screenshots, console/network errors. |
| `shadcn` | Only when shadcn/ui primitives or design tokens are changed alongside SEO work. |
| `clerk-setup` / `clerk-tanstack-patterns` | Only if auth work intersects indexability or route protection. |
| `opencode` | Editing OpenCode skills/config/plugins; not for site SEO. |
| `find-skills` / `skillsmp:search-skills` | Discover additional skills only when a required capability is missing; do not install third-party skills without explicit user confirmation and source/security review. |

## Orchestration rules

1. Load `seo-expert` first for SEO work in this repo.
2. Load global `seo` when the task spans multiple specialists or needs the bundled runtime/report tools; otherwise load only the matching `seo-*` specialist(s).
3. Load `tanstack` + `context7-mcp` before SEO code changes; load `frontend` for UI/template edits.
4. Load `browser` for runtime verification.
5. Use `seo-dataforseo`, `seo-google`, `seo-bing`, `seo-firecrawl`, etc. only when credentials/MCP tools for those data sources are available; otherwise state what data is missing.
6. External ecosystem skills from `skills.sh` are optional and not pre-approved; never install them implicitly or report unverified recommendations from them as facts.

## Source-of-truth order

1. User requirements and repository docs (`AGENTS.md`, `CONTEXT.md`, `DESIGN.md`, `frontend/README.md`, `backend/README.md`).
2. Current official search-engine documentation and field/lab data; current framework docs via Context7.
3. Installed SEO suite (`seo`, specialists) and project implementation skills.
4. Generic/third-party guidance — adapt with evidence; do not copy blindly.
