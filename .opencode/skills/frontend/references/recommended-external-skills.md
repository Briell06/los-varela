# Recommended External Frontend Skills

These are ecosystem skills surfaced by `npx skills find` / skills.sh that fill gaps beyond the installed suite. **None of these are installed by this repository skill.** Do not claim to load them until they are installed in OpenCode and verified; follow `find-skills` rules: review source/security and get explicit user confirmation before installing. Never pass `-y` to skip interactive confirmation.

Install as project-scoped by default (add `-g` only if the user explicitly requests global). If installed, load them with the host skill tool using their installed skill ID/name and reconcile their guidance with `DESIGN.md`, `CONTEXT.md`, and the loaded `frontend`/`tanstack`/`seo-expert` skills.

## Must-have candidates

| Candidate | Source / installs | Why it matters | Install command (after confirmation) |
| --- | --- | --- | --- |
| `web-design-guidelines` | `vercel-labs/agent-skills` · ~1M installs | Reviews UI code against Vercel's Web Interface Guidelines: accessibility, focus, forms, motion, typography, performance, dark mode, touch, i18n. Complements `frontend-design` and `ui-ux-pro-max` for review/audit passes. | `npx skills add vercel-labs/agent-skills@web-design-guidelines` |
| `frontend-ui-engineering` | `addyosmani/agent-skills` · ~103K installs | Builds production-quality, accessible, responsive interfaces with senior-level UI engineering standards; good for build/refactor tasks. | `npx skills add addyosmani/agent-skills@frontend-ui-engineering` |
| `accessibility` | `addyosmani/web-quality-skills` · ~85K installs | Evidence-led WCAG 2.2 accessibility audit and remediation workflow (keyboard, screen reader, contrast, semantics). | `npx skills add addyosmani/web-quality-skills@accessibility` |
| `performance` + `core-web-vitals` | `addyosmani/web-quality-skills` · ~51K installs each | Field-data/trace-driven performance optimization and targeted LCP/INP/CLS workflows; complements `react-best-practices`. | `npx skills add addyosmani/web-quality-skills@performance` · `npx skills add addyosmani/web-quality-skills@core-web-vitals` |
| `web-quality-audit` | `addyosmani/web-quality-skills` · ~46K installs | Coordinates web-quality audits across performance, accessibility, SEO, and best practices. | `npx skills add addyosmani/web-quality-skills@web-quality-audit` |
| `best-practices` | `addyosmani/web-quality-skills` | Security, browser compatibility, and code-quality checks aligned with Lighthouse best-practices audits. | `npx skills add addyosmani/web-quality-skills@best-practices` |

## Specialized / optional candidates

| Candidate | Source / installs | Use when | Install command (after confirmation) |
| --- | --- | --- | --- |
| `fixing-accessibility` | `ibelick/ui-skills` · ~25K installs | Focused remediation of existing a11y violations. | `npx skills add ibelick/ui-skills@fixing-accessibility` |
| `webapp-testing` | `anthropics/skills` · ~241K installs | Browser-based web app testing beyond the current Playwright/browser workflow. | `npx skills add anthropics/skills@webapp-testing` |
| `browser-testing-with-devtools` | `addyosmani/agent-skills` · ~90K installs | Runtime DOM/console/network/performance investigation if Chrome DevTools MCP is configured. | `npx skills add addyosmani/agent-skills@browser-testing-with-devtools` |
| `vercel-react-view-transitions` | `vercel-labs/agent-skills` · ~236K installs | React View Transitions patterns when the installed `view-transitions-api` skill needs more depth. | `npx skills add vercel-labs/agent-skills@vercel-react-view-transitions` |
| `gsap-react` | `greensock/gsap-skills` · ~109K installs | Only when GSAP is actually used for animations. | `npx skills add greensock/gsap-skills@gsap-react` |
| `design-taste-frontend` | `leonxlnx/taste-skill` · ~929K installs | Alternative design-direction/taste guidance; review its source before adopting since `frontend-design` + `ui-ux-pro-max` already cover this. | `npx skills add leonxlnx/taste-skill@design-taste-frontend` |

## Verification before recommending/installing

- Inspect the candidate's `SKILL.md` and relevant companion files/source repository; check license, scripts, permissions, and network calls.
- Confirm install count, source reputation, GitHub stars, and security audit status on skills.sh; prefer official/maintained sources.
- Report any unresolved risk or missing file to the user before asking for install confirmation.
- After installation, verify the skill is discovered by OpenCode and record its exact ID.
