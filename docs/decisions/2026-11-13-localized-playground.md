# Localized, themeable component playground

Date: 2026-11-13

## Decision

Extend the existing Vite playground rather than create a second application.
Keep its registry, mounted adapter demos, hash routes, and preview cleanup.
Provide English and Ukrainian UI/catalog text, light/dark/system preferences,
an overview with actual demo availability, and explicit preview width/reset
controls. Retain the existing mobile navigation and add a wrapping settings bar,
touch-sized controls, focus styling, and reduced-motion support.

## Reasoning and boundaries

The playground already imports the workspace packages and executes their demos.
A separate project would duplicate that integration and its cleanup contracts.
Native select controls are sufficient for language, theme, and preview width.
Theme changes update both shell colors and the root classes/data attribute used
by the shared component CSS, without remounting an active demo. System mode
tracks OS changes; storage failures do not block the page.

Localization preserves API identifiers and source snippets. Catalog descriptions,
prop descriptions, headings, accessible names, search, and status labels are
translated. Example fixture text retains its source language. Locale changes
dispose and remount the current page, retaining the route and search query.
Sidebar document listeners are released before replacement. A reset releases the
active demo's cleanup callback before remounting it.

The 375px/768px controls constrain the demo container to the available width.
They do not emulate a device, affect viewport media queries, or establish mobile
browser behavior. Catalog/demo counts are computed from registry and preview
availability; they do not represent automated test coverage or adapter parity.

This commit is limited to the playground shell, localization, preference tests,
and documentation. Concurrent adapter, dependency, and registry work is not
included. The translation dictionary also retains the committed Select prose so
it works independently of the concurrent native-Select description update.

## Verification

- `pnpm --filter playground build` passed: tsgo, Svelte checking (zero errors and
  warnings), and Vite production output. Vite retains its large-chunk advisory.
- `pnpm --filter playground test` passed 8 Node tests: theme resolution/persistence,
  OS changes, blocked storage, locale persistence/subscriptions, Ukrainian
  pluralization, and translation coverage for every current catalog description.
  These tests do not start a browser. The localization tests use Node's built-in
  experimental TypeScript stripping API, with no additional dependency.
- Workspace `pnpm build`, `pnpm typecheck`, and `pnpm test` were attempted and
  failed in concurrent adapter/MCP work (including Solid attribute/type errors,
  missing generated CSS exports, and Remix runtime/test failures). Those results
  are a boundary of this run, not a clean workspace certification. Subsequent
  focused playground builds passed as workspace dependency outputs changed.
- No browser automation, E2E suite, screenshots, or video were run: the user
  explicitly requested static checks only. Mobile layout and native overlay
  interaction remain unverified in a browser.
