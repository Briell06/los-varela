# Los Varela — Design System

A calm, trustworthy storefront aesthetic: deep forest green, soft sage neutrals, warm off-white surfaces, and a restrained ochre accent for price drops/promotional highlights. Avoid generic purple/blue SaaS gradients.

## Brand Anchors

- **Primary:** `#125441` — deep forest green (main brand color, buttons, active nav, links emphasis)
- **Primary hover/active:** `#0E4033` (pressed/active), `#1B6A52` (lighter interactive states)
- **Accent:** `#C89B4B` — warm ochre for promotions, sale badges, ratings, small highlights only
- **Neutrals:** warm, slightly green-tinted off-whites and charcoal greens

## Tailwind / shadcn Semantic Tokens (Light Theme)

| Token | Value | Usage |
| --- | --- | --- |
| `--background` | `#F7FAF8` | Page background |
| `--foreground` | `#10231B` | Primary text |
| `--card` | `#FFFFFF` | Cards, product tiles, headers |
| `--card-foreground` | `#10231B` | Text on cards |
| `--popover` | `#FFFFFF` | Menus, dialogs |
| `--popover-foreground` | `#10231B` | Text in overlays |
| `--primary` | `#125441` | Primary buttons, focus/active states, key links |
| `--primary-foreground` | `#F7FBF9` | Text/icons on primary |
| `--secondary` | `#E7F1EA` | Soft sage secondary surfaces |
| `--secondary-foreground` | `#123D2F` | Text on secondary |
| `--muted` | `#EDF4EF` | Muted panels, skeletons |
| `--muted-foreground` | `#566B61` | Secondary text, metadata |
| `--accent` | `#C89B4B` | Sale/promo highlights (sparingly) |
| `--accent-foreground` | `#23180A` | Text on accent |
| `--destructive` | `#B42318` | Errors, destructive actions |
| `--destructive-foreground` | `#FFFFFF` | Text on destructive |
| `--border` | `#D5E3DA` | Dividers, card borders, inputs |
| `--input` | `#D5E3DA` | Input borders |
| `--ring` | `#125441` | Focus rings |
| `--radius` | `0.625rem` | Base corner radius |

Supporting brand scale:
- Green 950 `#0A2E24`
- Green 900 `#0E4033`
- Green 800 `#125441` (primary)
- Green 700 `#1B6A52`
- Green 500 `#3D9275`
- Green 300 `#8CC2AA`
- Green 100 `#D9ECE2`
- Green 50 `#F1F8F4`

Charts: `#125441`, `#3D9275`, `#8CC2AA`, `#C89B4B`, `#566B61`.

## Dark Theme

| Token | Value |
| --- | --- |
| `--background` | `#08140F` |
| `--foreground` | `#ECF5F0` |
| `--card` | `#0D1E18` |
| `--card-foreground` | `#ECF5F0` |
| `--popover` | `#0D1E18` |
| `--popover-foreground` | `#ECF5F0` |
| `--primary` | `#5DB592` |
| `--primary-foreground` | `#04150E` |
| `--secondary` | `#163328` |
| `--secondary-foreground` | `#DCEFE5` |
| `--muted` | `#142A22` |
| `--muted-foreground` | `#9BB4A8` |
| `--accent` | `#D9A441` |
| `--accent-foreground` | `#221606` |
| `--destructive` | `#F05343` |
| `--destructive-foreground` | `#1B0503` |
| `--border` | `#234237` |
| `--input` | `#234237` |
| `--ring` | `#7CC6A8` |

These dark values prioritize legibility; adjust only with contrast checks (WCAG AA: 4.5:1 body text, 3:1 large text/UI boundaries).

## Typography and Styling

- Brand fonts: **Fraunces** (display serif, headings/hero) and **Manrope** (UI/body sans), loaded in `frontend/src/styles.css`.
- Tailwind v4 CSS variables are wired through `@theme inline` in `frontend/src/styles.css`; shadcn components consume the semantic tokens automatically. The Los Varela brand palette above is implemented for both light and dark (`:root` / `.dark`).
- Keep CSS variable names aligned with shadcn conventions and use the semantic tokens (`bg-card`, `text-muted-foreground`, `border-border`, `bg-primary`, etc.) rather than raw zinc/black values.
- Prefer generous whitespace, subtle sage-tinted borders, soft shadows, rounded product imagery, and green call-to-action buttons. Use ochre accent only for discounts, badges, or small focal points.
- States: hover uses primary darkening; focus visible uses `ring` green; disabled uses muted background/muted-foreground; sale/compare-at prices use `fake_price` shown muted with strikethrough and `price` in primary/foreground.
- Motion lives in `frontend/src/styles.css` (entry/fade/rise animations, cart feedback, scroll reveal). Keep motion subtle and never make content visibility depend on animation support.

## Responsive Direction

- **Mobile-first:** phones (320/390px) are the primary target. Use the fixed bottom `MobileBottomNav` for primary navigation (Inicio, Productos, Categorías, Carrito). The cart nav item is always present; its badge/count appears only when the cart has at least one item. Home keeps its mobile brand header/footer; other mobile pages omit the desktop footer.
- **Tablet (768/1024px):** desktop header/footer appears at `md`; catalog uses 2–3 columns, categories 2–3 columns, and the products filter rail becomes sticky at `lg+`.
- **Desktop (1280/1366/1440/1920px):** secondary but complete **editorial storefront** experience, not a stripped mobile view:
  - Shared centered `max-w-7xl` container, sticky `SiteHeader` (4.5rem), `SiteFooter`, and generous editorial spacing.
  - Home: split hero, value chips, featured products, category preview, trust/ordering band, brand video, closing CTA.
  - Products: sticky left filter sidebar (`18rem`/`19rem` at `xl`) with search, category chips, price range, ordering; responsive 3/4-column grid with infinite scroll.
  - Categories: 3-column (`lg`) / 5-column (`xl`) grid with a horizontal callout.
  - Product detail: 2-column layout with sticky purchase/info column, breadcrumbs, formatted pricing, promise chips, and related-products carousel.
  - Cart: 2-column layout with sticky summary; mobile stack order preserved.
  - Error/404 states: centered `max-w-3xl` cards with clear recovery actions.
- **Admin (`/admin`) is excluded** from the desktop storefront redesign.

## Motion and Accessibility Guardrails

- **Reduced motion:** all custom animations, transitions, smooth scrolling, cart feedback, and scroll reveal are disabled under `prefers-reduced-motion: reduce`; the homepage brand video pauses and stays on its poster. Scroll reveal only transforms position (never fades text to low contrast), and there are no infinite drift/glow loops.
- **Autoplay media:** the looping brand video includes a 44px pause/play control (`aria-label`/`aria-controls`) so users can stop motion at any time, in addition to the reduced-motion default.
- **Focus & keyboard:** visible focus-visible rings on all interactive controls, branded focus ring on mobile bottom-nav links, skip link to `#contenido-principal` that avoids the sticky header via scroll margin, keyboard-accessible mobile nav, route-change focus to `main` with polite heading announcement, and safe focus handling for the cart clear confirmation.
- **Semantics & labels:** Spanish `lang="es-MX"`, one visible `<h1>` per page (including route-level product/category error states), sequential heading levels in cards/empty states, labeled landmarks/navs, form labels and error associations (including cross-field price range errors), alt text for product/category images, hidden duplicate card image links, and `aria-current` active nav states.
- **Touch & readability:** primary controls and mobile nav items meet comfortable touch sizes; secondary text links have at least a 24px target height; body text maintains WCAG AA contrast against the sage/off-white surfaces.
- **Verification widths:** 320, 390, 768, 1024, 1280, 1366, 1440, 1920. Every public page should have no horizontal overflow at these widths.
