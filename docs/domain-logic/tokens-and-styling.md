# Tokens, CSS Layers & Theme System

> **Back to atlas:** [README.md](README.md) · **Package:** `@umstack/core`
> (`packages/core/src/css/`) · **Verified at HEAD:** `d2494ac` (`2026-12-22`)

## Stylesheet Inventory & Export Surface

`@umstack/core` ships **69 CSS files** (`packages/core/src/css/*.css`) copied verbatim into
`dist/` by `cp src/css/*.css dist/` (`packages/core/package.json:98`) and exposed as **69 CSS
exports** (`./css` → `./dist/index.css` plus 68 individual `./css/<name>` subpaths;
`packages/core/package.json:17-89`).

- **Aggregate stylesheet (`packages/core/src/css/index.css:1-67`):** Imports `a11y.css`,
  `theme.css`, `animations.css`, and all 64 component stylesheets (67 total).
  `packages/core/src/index.ts` mirrors the same 67 imports.
- **Opt-in reset (`packages/core/src/css/preflight.css:12-275`):** Intentionally excluded from
  `index.css` and `src/index.ts`; consumers import `@umstack/core/css/preflight` only when they
  want the Tailwind-inspired reset.
- **Tree-shaking & side effects:** `packages/core/package.json:91-93` declares
  `"sideEffects": ["*.css"]` so bundlers preserve CSS side-effect imports inside adapter
  components.

### Selective Import Order for Granular Consumers

Applications importing individual component stylesheets instead of `@umstack/core/css` must
import the shared foundations once beforehand:

1. `@umstack/core/css/theme` (`packages/core/src/css/theme.css:29-305`) — `--um-*` palette,
   scale, shadow, and easing variables.
2. `@umstack/core/css/animations` (`packages/core/src/css/animations.css:29-411`) — keyframes,
   motion tokens, `[data-disable-animation]`, and `prefers-reduced-motion` rules.
3. `@umstack/core/css/a11y` (`packages/core/src/css/a11y.css:2-72`) — `:focus-visible` outlines
   and `@media (forced-colors: active)` native fallbacks.
4. `@umstack/core/css/<component>` — individual component stylesheets (adapter components
   already import their own stylesheet).

## Cascade Layers & Theme Boundaries

| Layer | Files | Responsibility & Host Interaction |
| --- | --- | --- |
| `@layer base` | `theme.css:29-305`, `preflight.css:12-275`, `animations.css:29-44` | Low-specificity (`:where(...)`) theme tokens, animation duration tokens, and optional HTML reset. |
| `@layer components` | `a11y.css:2-72`, `animations.css:317-411`, all 64 component `.css` files | Component styling via semantic class names and `data-*` state/variant selectors. **Unlayered host resets override this layer** — applications and `playground` must layer or scope their resets. |
| Unlayered keyframes & helpers | `animations.css:46-315` | `um-`-prefixed `@keyframes` (`um-shimmer`, `um-spinner-spin`, `um-drip-expand`, `um-popover-enter/exit`, `um-toast-progress`, etc.) plus `.um-popover-motion` and `.um-toast-progress`. |

### Theme Boundary Selectors (`packages/core/src/css/theme.css`)

- **Light (default):** `:where(:root, [data-theme="light"], .light)`
  (`packages/core/src/css/theme.css:31-164`) sets `color-scheme: light`.
- **Dark:** `:where([data-theme="dark"], .dark)` (`packages/core/src/css/theme.css:166-299`)
  sets `color-scheme: dark` and swaps inverted color ramps (`50`–`900`), surface levels
  (`--um-content1`..`4`), and dark-mode inset shadows.
- **Nested boundaries resolve cleanly:** Both light and dark blocks redefine `--um-danger-solid`
  (`danger-600` light vs `danger-300` dark; `theme.css:129,264`), `--um-tabs-default-cursor`
  (`--um-background` light vs `--um-default` dark; `theme.css:130,265`), and
  `:where(:root, [data-theme], .light, .dark)` applies
  `color: var(--um-foreground); background-color: var(--um-background)` (`theme.css:301-304`).
- **Full HSL values, zero Tailwind compiler requirement:** Every color token holds a complete
  `hsl(...)` expression rather than raw channel tuples so plain-CSS consumers can compose shades
  with `color-mix()` (`theme.css:30`).

## Token Namespace Map

| Token Family | Code Anchor | Defined Scope / Values |
| --- | --- | --- |
| Surfaces & neutral ramp | `packages/core/src/css/theme.css:33-67,168-202` | `--um-background`, `--um-foreground`, `--um-foreground-50..900`, `--um-content1..4` (+ `-foreground`), `--um-default-50..900`, `--um-divider` (15% alpha), `--um-focus`, `--um-overlay`. |
| Semantic ramps | `packages/core/src/css/theme.css:68-131,203-266` | `--um-{primary,secondary,success,warning,danger}` (`50..900`, base, `-foreground`) plus `--um-danger-solid` and `--um-danger-solid-foreground`. |
| Typography, radii & borders | `packages/core/src/css/theme.css:132-147,154-155` | `--um-font-size-{tiny,small,medium,large}` (`0.75..1.125rem`), `--um-line-height-*`, `--um-radius-{none,small,medium,large,full}` (`0/8/12/14/9999px`), `--um-border-width-{small,medium,large}` (`1/2/3px`). |
| Shadows, opacity & motion | `packages/core/src/css/theme.css:148-163`, `packages/core/src/css/animations.css:29-44` | `--um-shadow-{small,medium,large}`, `--um-opacity-disabled` (`.5`), `--um-opacity-hover` (`.8` light / `.9` dark), `--um-transition-duration` (`250ms`), `--um-ease*`, `--um-animation-*`. |
| Adapter-written inline props | `packages/core/src/__tests__/umsystem-style-parity.test.ts:73` | Only 3 fallback-free custom properties are intentionally written by adapter runtimes at mount: `--tooltip-offset`, `--toast-duration`, `--autocomplete-item-height`. |

## NextUI v2 / UMSystem Style Provenance & Guardrails

Visual tokens and component recipes derive from `umsystem-ui` (attributed to HeroUI v2 /
`@heroui/theme@2.4.26`, MIT license retained in `packages/core/src/css/theme.css:1-27` and
[umsystem-style-provenance.md](../umsystem-style-provenance.md)). Do not replace NextUI v2
recipes with HeroUI v3 unless explicitly requested.

Key UMSystem deviations guarded by
`packages/core/src/__tests__/umsystem-style-parity.test.ts:70-263`:
- **Button contrast & wrapping (`umsystem-style-parity.test.ts:90-172`):**
  Bordered/light/ghost/faded text uses `-700`/`-800` shades; solid/shadow/hovered-ghost danger
  uses `--um-danger-solid` + white `--um-danger-solid-foreground`; labels wrap inside
  `min-height` boxes; enabled buttons stay opaque on hover and animate only
  `transform, scale, opacity`.
- **Fields & choice controls (`umsystem-style-parity.test.ts:174-242`):** Labels, placeholders,
  and descriptions use `foreground-600`; errors and invalid labels use `danger-700`; Checkbox
  radii scale `radius-medium × 0.5/0.6/0.7`.
- **Tabs & Card (`umsystem-style-parity.test.ts:244-271`):** Tabs keep `px-3`, `default-600`
  text, `0.3` disabled opacity, and `default-100` unselected hover. The selected tab has the
  cursor background: from the moving `.tab-cursor` in Web, Remix and React, from the tab itself
  where no positioned cursor exists. Card slots use `p-3` (`0.75rem`) with retained borders and
  dividers.
- **Zero unresolved custom properties (`umsystem-style-parity.test.ts:70-88`):** Static test
  verifies every fallback-free `--*` variable resolves inside core CSS except the 3
  adapter-written inline properties.

## Modern CSS, Mobile Touch & Motion Contracts

- **Native Accordion disclosure animation (`packages/core/src/css/accordion.css:165-188`):**
  Feature-gated behind
  `@supports selector(details::details-content) and (interpolate-size: allow-keywords) and (transition-behavior: allow-discrete)`;
  unsupported browsers degrade to instant native `<details>` toggle. Disabled by
  `[data-disable-animation]` and `prefers-reduced-motion: reduce`.
- **Stable overlay scrollbars (`packages/core/src/css/modal.css:120,280,286,307`,
  `packages/core/src/css/drawer.css:200`, `packages/core/src/css/alert-dialog.css:246`):**
  `scrollbar-gutter: stable` prevents layout shift when overflow appears; mobile Modal resets
  gutter to `auto` on the outer surface when `data-scroll-behavior="inside"` is active
  (`modal.css:286`).
- **Native dialog geometry (`packages/core/src/css/modal.css:42-64,323-342`,
  `packages/core/src/css/drawer.css:6-7`, `packages/core/src/css/alert-dialog.css:78-81`):**
  Modal matches the 9 NextUI v2 desktop max-widths (`xs` `20rem` through `5xl` `64rem`), renders
  a full-width phone sheet for `data-placement="auto"` below `640px`, and lets
  `data-size="full"` override radius. Drawer resets `inset: auto; margin: 0` so browser defaults
  never pin right drawers left; AlertDialog centers with `margin: auto` when placement is
  omitted.
- **Anchored Popover (`packages/core/src/css/popover.css:20-34`):** Uses single-axis logical
  `position-area` (`block-start`/`block-end`/`inline-start`/`inline-end`) with
  `position-try-fallbacks: flip-block, flip-inline` so centered popovers never collapse to
  trigger width or cover their trigger
  ([2026-11-21-cross-adapter-dialogs.md](../decisions/2026-11-21-cross-adapter-dialogs.md)).
- **Coarse-pointer touch target ordering (`packages/core/src/css/select.css:439,469-470`):**
  `.select-native`'s `@media (pointer: coarse)` rule
  (`min-block-size: 2.75rem; font-size: max(1rem, 16px)`) MUST stay after `font: inherit` so the
  `font` shorthand does not clobber the 16px zoom-prevention size
  ([2026-11-27-select-touch-sizing.md](../decisions/2026-11-27-select-touch-sizing.md)).
- **Reduced motion & forced colors (`packages/core/src/css/animations.css:319-411`,
  `packages/core/src/css/a11y.css:16-71`):**
  `[data-disable-animation]:not([data-disable-animation="false"])` kills animations/transitions
  on self, descendants, and pseudo-elements. `prefers-reduced-motion: reduce` works even without
  `preflight.css`. `@media (forced-colors: active)` restores native borders and native
  checkbox/radio/switch/slider/progress presentation.
- **Host layout & bundler guardrails:** Flex/grid containers holding Umstack fields should set
  `min-inline-size: 0` to prevent overflow on narrow screens
  ([mobile.md](../components/mobile.md)); Vite/esbuild consumers should keep
  `build.cssTarget: 'esnext'` (`playground/vite.config.ts:17`) so `:dir()` RTL selectors are not
  lowered.

## Key Decision Records

- [2026-11-13-modern-css.md](../decisions/2026-11-13-modern-css.md) ·
  [2026-11-13-mobile-components.md](../decisions/2026-11-13-mobile-components.md) ·
  [2026-11-13-component-accessibility.md](../decisions/2026-11-13-component-accessibility.md) ·
  [2026-11-21-solid2-nextui-visuals.md](../decisions/2026-11-21-solid2-nextui-visuals.md) ·
  [2026-11-27-select-touch-sizing.md](../decisions/2026-11-27-select-touch-sizing.md)
