# UMSystem presentation sources

The shared theme and animation CSS adapts the UMSystem UI presentation sources
at revision `dab976a54a1eba3bed8fa628ea7eb799cb531032`, inspected on 2026-10-06.
UMSystem attributes these sources to HeroUI v2 revision
`4308b031c285205ad373620d71b5605cd13d7081` (theme 2.4.26). Its original copyright
and permission notice is retained below and in the distributed CSS headers.

Source paths in `umsystem-ui`:

- `app/src/components/ui/styles/theme-tokens.json` and `app/styles/ui-tokens.css`
  provide the complete light and dark color ramps, surfaces, typography, radii,
  borders, shadows, and opacity values.
- `app/styles/ui-animations.css` supplies shimmer, spinner, ripple expansion,
  appearance, indeterminate progress, sway, blink, and fade keyframes.
- `app/styles/ui-motion.css` supplies the sampled 300ms popover entry spring,
  150ms exit, and toast countdown transform.
- `app/styles/ui-utilities.css` supplies the 250ms common transition duration.
- `app/src/components/ui/motion.ts` supplies the four common easing curves.

`packages/core/src/css/theme.css` translates `--ui-*` colors from HSL channel
values into complete `--um-*` HSL colors so plain CSS consumers can use
`color-mix()`. Divider color includes the source's 15% opacity. Shadow names
become `--um-shadow-*`, and opacity names become `--um-opacity-disabled` and
`--um-opacity-hover`. Theme boundaries support `data-theme="light"`,
`data-theme="dark"`, `.light`, and `.dark`; the default is light. Consumers can
override these variables through ordinary CSS.

`packages/core/src/css/animations.css` prefixes keyframes with `um-` to avoid
collisions with host applications and defines every shared animation token.
The sampled popover spring and countdown remain available as
`.um-popover-motion` and `.um-toast-progress`. Component animation opt-outs
apply to generated pseudo elements and descendants. Reduced motion suppresses
component transitions, decorative animations, and animated countdowns even
when the optional preflight stylesheet is omitted. Toast lifetime and component
state changes remain controlled by their existing interaction code.

The following additional component recipes come from UMSystem application UI:

- EmptyState: `app/src/components/EmptyState.tsx`.
- Stat: `app/src/components/StatTile.tsx` and
  `app/src/features/organization-structure/components/StatisticsHeader.tsx`.
- Stepper: `app/src/components/wizard/WizardStepper.tsx`.
- CopyButton: `app/src/features/calendar-events/components/VideoLinkButtons.tsx`.
- SearchInput: `app/src/features/layout/default/components/HeaderSearch.tsx`.
- NavLink: `app/src/features/layout/default/components/SidebarComponents.tsx`.

These components retain the library's Remix 3 interaction model and shared
plain CSS tokens. Their focused tests cover their public behavior; CSS contract
tests check token coverage, light/dark values, keyframe schedules, opt-outs,
and reduced motion. These static contracts do not assert browser rendering.

## Importing the shared presentation

Import `@umstack/core/css` once for the complete theme, motion, and component
styles. Granular web-component consumers can import `@umstack/core/css/theme`
and `@umstack/core/css/animations` once before their component styles. The Remix
components import the shared core and their component styles automatically.
Place `class="dark"` or `data-theme="dark"` on a theme boundary for dark mode;
use `class="light"` or `data-theme="light"` to return a nested region to light mode.

The new components are exported from `@umstack/remix` and `@umstack/web`, and
from their named subpaths. The other framework adapters can use the web
components directly; they do not yet expose named wrappers for these additions.

## Retained upstream license

MIT License

Copyright (c) 2020 Next UI Inc.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
