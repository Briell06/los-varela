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

- Existing starter fonts: **Fraunces** (display serif, headings/hero) and **Manrope** (UI/body sans). Keep this pairing unless a deliberate rebrand happens.
- Use Tailwind v4 CSS variables wired through `@theme inline` in `frontend/src/styles.css`; shadcn components consume the semantic tokens automatically.
- Replace the leftover starter `--sea-ink`/`--lagoon` demo styling and the default zinc/black palette with the tokens above when building the storefront; keep CSS variable names aligned with shadcn conventions.
- Prefer generous whitespace, subtle sage-tinted borders, soft shadows, rounded product imagery, and green call-to-action buttons. Use ochre accent only for discounts, badges, or small focal points.
- States: hover uses primary darkening; focus visible uses `ring` green; disabled uses muted background/muted-foreground; sale/compare-at prices use `fake_price` shown muted with strikethrough and `price` in primary/foreground.

## UI Rules

- Mobile-first responsive layouts; catalog grids should adapt 1 → 2 → 3/4 columns with consistent card heights and image aspect ratios.
- Primary target is mobile: use a bottom mobile navbar for primary nav (landing, products, categories, cart). The cart nav item is always present; its badge/count appears only when the cart has at least one item. Desktop/PC gets a simple, functional UI only.
- Spanish (Mexico) copy and labels; prices are in USD and formatted consistently through the shared `formatPrice` helper.
- Use `lucide-react` icons and existing shadcn primitives (`src/components/ui`) rather than new raw controls.
- Maintain accessible focus states, labels, alt text on product/category images, and empty/loading/error states for all data views.
