# partners.tano.ai → `/partners` (Kaplun)

Captured 2026-12-01 from `https://partners.tano.ai/` in Chromium at 1365×768, 1568×900 and
390×844. The source is a standalone sign-in chooser, not a marketing page: no site header,
footer or consent banner, only a 4px spectrum rule, the wordmark, one heading and two cards.

## Route map

| Source | Local | Files |
| --- | --- | --- |
| `https://partners.tano.ai/` | `/partners` | `src/app/partners/page.tsx`, `_components/partners-chooser.tsx`, `src/styles/partners.css`, `src/content/pages/partners.json` |

Sign-in destinations are out of scope, so the cards keep the Kaplun partner-app endpoints
(`https://partners.kaplun.tech/partner/login`, `/merchant/login`) already linked from the
footer and for-creators page.

## Layout and type

| Element | Desktop | <640px |
| --- | --- | --- |
| Page | `#fbf9f5`, ABC Whyte, 15px/1.55, tracking −0.025em | same |
| Main | max 1024px, padding 48px 40px; content 944px | padding 40px 16px 48px; content 358px |
| Wordmark | 28px tall; Kaplun glyph + word lockup, 10px gap | same |
| Intro | margin-top 96px, max 900px | margin-top 64px |
| H1 | 72px/1.02, 350, −0.03em, `#1a1815` | 44px/1.02 |
| Intro copy | 17px/1.45, `#504d41`, margin-top 20px | same |
| Grid | 56px top, 2×464px, gap 16px | 40px top, one column |
| Card | 307.75px tall, radius 28px, padding 36px, `justify-content: space-between` | 300px min-height, padding 28px |
| Icon / arrow | 44px circles; icon bg `#fbf9f514` dark, `#1a18150d` light | same |
| Eyebrow | Semi Mono 12px/1.55, 400, 0.08em, uppercase | same |
| Card title | 40px/1.05, 350, −0.02em | 32px/1.05 |
| Card body | 15px/1.45, muted `#a29e95` dark / `#504d41` light | same |
| Footer row | 15px/1.55, 500, margin-top 40px | same |

Cards: dark `#0e0d0c` with `#fbf9f5` text first, white `#fff` with `#1a1815` text second.
Top rule gradient: `#f3c507 0%, #89de16 22%, #46b7d1 50%, #8464e3 71%, #cc6add 88%, #f3c507 100%`
(the repo's `--gradient-spectrum-loop`), static.

## Motion and states

- No entrance, reveal, scroll or looping animation. The page is static until interaction.
- Hover (source: `tp-glow`, `hover:-translate-y-0.5`, `group-hover:translate-x-0.5`):
  card lift −2px and glow
  `-14px 6px 28px -10px #46b7d1, 0 10px 30px -10px #cc6add, 14px 6px 28px -10px #fb751f`;
  arrow +2px. Card 300ms, arrow 200ms, `cubic-bezier(0.4,0,0.2,1)`.
- Focus-visible: 2px `#1a1815` outline, 4px offset.
- Glow is pointer-agnostic in the source; lift/arrow are `@media (hover:hover)` only.

## Reuse from this repo

- Fonts/tokens: `--typeface-*`, `--weight-*`, `--end-ground-light/dark`, `--wire-ink`,
  `--gradient-spectrum-loop`, `--unit-*`, `--tracking-body`.
- Wordmark: `glyphSvg`/`wordSvg` from `src/components/layout/logo-svg.ts`, rendered through the
  existing `.wire-nav-mark-glyph` / `.wire-nav-mark-word` classes at `--mark-height: 28px`.
- Content/metadata: `src/content/pages/partners.json` through the Zod page schema and
  `buildPageMetadata`; route manifest and sitemap are generated.
- Chrome suppression uses the existing `body:has(...)` route pattern (cf. `.wire-contact`).

## Verification

`node scripts/compare-partners.mjs` (Playwright + pixelmatch, hover-capable Chromium) compares
the live source with `http://127.0.0.1:3000/partners`:

| Width | Masked pixel diff | Geometry | Hover |
| --- | --- | --- | --- |
| 1365×768 | 0% | OK | glow/lift/arrow match |
| 1568×900 | 0% | OK | glow/lift/arrow match |
| 390×844 | 0% | OK | n/a |

Masks cover only the brand substitution: the wordmark box and the single-line h1 (Tano → Kaplun).
Remaining gap: the Kaplun lockup is wider than the Tano mark (153.48px vs 119.53px); everything
else is pixel-identical. The Kaplun partner app endpoints are not part of this clone.
