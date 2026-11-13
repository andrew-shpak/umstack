# Apply modern CSS to existing component behavior

Date: 2026-11-13

## Decision

Use modern CSS to repair native accordion motion, stabilize constrained overlay
scrolling, and make message typography independent of the optional preflight.
Keep the changes in existing core stylesheets so framework adapters share the
same behavior without new props, exports, dependencies, or JavaScript observers.

Two agents reviewed browser releases and current component/adapter source;
one also implemented the accordion repair and its focused source-contract tests.

## Release review and selection

Reviewed [Safari 27.0](https://webkit.org/blog/18325/webkit-features-for-safari-27-0/),
[Safari 27.1](https://webkit.org/blog/18486/webkit-features-for-safari-27-1/), and
[Chrome 157](https://chromestatus.com/release-notes/157) release notes, then
consulted feature-specific browser documentation linked in
[the component guide](../components/modern-css.md).
Chrome's page still labels its notes Preview; a scheduled release date alone
is not proof that a feature is available to every consumer.

Do not add foldable-device APIs, experimental decoration, or page-wide animation
settings without an actual component need. The project already uses native
anchor positioning, starting styles, discrete dialog transitions, content-sized
textareas, color mixing, and table scrollbar gutters; duplicating them would
not add functionality.

## Boundaries and trade-offs

- Accordion previously checked interpolation support but never enabled it, and
  animated an inner child that the native disclosure hides during closing.
  Animate `::details-content`, enable interpolation there, and defer native
  content visibility for the transition. Require all necessary features and
  preserve immediate native behavior elsewhere. Keep reduced-motion and explicit
  animation opt-outs local to the stylesheet, including the pseudo-element.
- Reserve one scrollbar gutter on the actual overlay scroll containers.
  Classic-scrollbar users trade a little permanent content width for stable
  layout. The mobile inside-scrolling Modal resets the outer gutter to avoid
  reserving space twice. Overlay scrollbars remain unaffected.
- Balance only short message titles, and pretty-wrap their descriptions. This
  avoids imposing a global text algorithm or changing control labels, editable
  text, and tables. Existing classes and theme tokens remain intact.

The playground adds native accordion examples; API descriptions and parity notes
link the behavior to its compatibility limits. These changes do not establish
new component parity or change selection/form ownership.

## Verification

- Core tests passed: 207 tests, including three new accordion CSS contracts.
- `pnpm build` passed on retry and verified 885 package entry points and
  declaration files. The first attempt stopped on existing modified Remix
  playground examples with missing inferred props; concurrent work corrected
  those files before the retry. No such fixes are part of this change.
- `pnpm typecheck` passed, including both Svelte checks with zero diagnostics.
- `pnpm test` passed all 1,429 package tests and seven playground tests, but
  failed the playground's catalog translation coverage test. Its first missing
  accessibility description also exists in the pre-change registry snapshot.
  The new Accordion description has a Ukrainian translation, checked directly.
- The final playground build passed after the example and translation edits.
  Vite still reports its existing chunk-size advisory.

Only task-owned CSS, the regression test, examples, translation, and documentation
are included. The checkout contains other concurrent feature and migration work.
Browser automation was not requested and is excluded by repository instructions;
no browser-layout or video evidence is claimed.
