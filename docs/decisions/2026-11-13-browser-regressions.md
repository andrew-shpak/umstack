# Browser coverage for accessibility, application adapters, and playground navigation

Date: 2026-11-13

## Decision

Add 29 Chromium browser tests using the existing Playwright runner and real
package-backed playground. Two agents implemented the application-adapter and
playground-navigation suites; the coordinating agent implemented accessibility
coverage, reviewed the additions, and owns the combined commit.

- Six accessibility workflows check tooltip descriptions and top-layer state,
  dynamically replaced triggers and cleanup, native input names/descriptions
  across validation changes, keyboard focus outlines, forced colors, and reduced
  motion.
- Sixteen application-component workflows cover SearchInput keyboard/debounced
  search, clearing/focus, FormData/reset, Stepper navigation/state across five
  frameworks, and adapter/route teardown and remounting.
- Seven playground workflows cover mobile disclosure/inert behavior, focus
  restoration, breakpoint changes, skip navigation, search recovery, locale
  persistence, and system/explicit theme preferences.

Use actual keyboard and pointer actions and observable accessible state. Inspect
native FormData and computed styles where those are the browser contract. The
empty SearchInput clear button is deliberately hidden, so inspect its native
disabled state through its component selector, then click it normally once the
field contains text. No forced clicks, synthetic search events, or delays are
used to bypass component behavior.

Refresh existing form test selectors to target the Web native-validation example
now that a second Remix example shares the page. Existing theme composition tests
use the public Theme control so they exercise the theme manager's complete update,
including the root `color-scheme`, rather than editing only two DOM attributes.
The Image page object waits for DOM readiness and the image container. Remote demo
image downloads no longer hold its container-only check at the page `load` event.
Other page objects retain their existing load timing for layout-sensitive checks.

## Browser findings

The forced-colors regression initially failed because the accessibility CSS was
loaded before component CSS with equal specificity. Later rules kept native
switch/progress controls clipped. Scope the forced-colors geometry and alternate
presentation rules to their component wrapper so they win regardless of this
load order.

The breakpoint test also reproduced a focus race: the browser may blur a hidden
sidebar before its `matchMedia` change handler runs. Remember the last focus-in
target so shrinking to mobile restores focus to the navigation toggle even after
that native blur. This preserves the handler's existing focus-restoration policy.
The CSS, focus, and Angular optional-length corrections are the only production
changes in this commit.

The Angular SearchInput demo exposed a separate defect: binding
`undefined` to the native `maxLength` property creates `maxlength="0"`, blocking
browser input. Its unit harness assigns `.value` directly, bypassing this native
constraint. Bind optional `minlength`/`maxlength` as nullable attributes, matching
the existing Angular Input pattern. The browser tests require actual typing,
search callbacks, clearing, FormData, and reset to work in all five adapters;
there are no skips or expected-failure annotations in the new suites.

## Verification boundaries

The shared checkout was being edited and built by other sessions during testing.
Initial development-server runs encountered missing generated modules and hot
reloads that reset running examples. Final browser verification uses a Vite
production snapshot served by `vite preview`, isolated from later source edits.
This verifies bundled runtime behavior; it does not replace TypeScript checks or
certify later concurrent edits. The ordinary runner remains `pnpm test:e2e`.

The initial `pnpm build` completed package builds but failed playground typechecking
in the already modified `remix-autocomplete.tsx` and `remix-dialogs.tsx` (`TS2339`
on `setup.multiple`, `setup.items`, and `setup.kind`). A direct playground Vite build
produced the runtime snapshot. Subsequent concurrent source fixes allowed the final
workspace build and typecheck to pass; this commit does not include those fixes.
No dependency versions or exports change. Browser reports, temporary preview
configuration, and video artifacts remain ignored. No Firefox, WebKit, assistive
technology, or real Windows high-contrast session is claimed.

## Checks

- Final `pnpm build`: passed, including validation of 885 package entry points and
  declaration files.
- Final `pnpm typecheck`: passed, including the playground and Svelte checks with
  zero errors/warnings.
- Focused `tsgo` check of all changed browser specs and the page object: passed.
- Core accessibility CSS unit test: passed.
- Breakpoint focus regression against the original snapshot: 2 failures in 6
  repeats. The corrected snapshot passed all 6 repeats.
- Layout and Image page checks passed all 24 cases in six repeated runs after
  keeping the shared navigation timing and narrowing the Image page wait.
- Final workspace `pnpm test`: passed, 1,471 tests. Earlier attempts lost a Vitest
  cache file and an MCP generated `dist/catalog.json` during concurrent work; the
  final complete run had neither failure. No unrelated cache/build configuration
  changes are included.
- Angular build, typecheck, and all 16 mounted-runtime tests passed after the
  optional native length binding fix.
- The ignored video at `ui-demos/browser-regressions/focus-and-forced-colors.webm`
  shows breakpoint focus recovery and operable switch/native progress presentation
  under Chromium forced-colors emulation, followed by native Angular search and
  clearing with focus restoration.

The existing Popover outside-click/reopen scenario remains outside this change:
the bottom-placement panel overlaps its trigger, and the panel's paragraph
intercepts the test's second real pointer click. A focused trace reproduced this;
do not mask the defect with a forced click. The other 16 Layout/Popover/application
smoke cases passed in that focused run.

Final full Chromium snapshot run: 328 passed, 1 failed, with no skipped or expected
failures. All 29 new tests passed normally. The sole failure is the existing
Popover trigger-interception case described above. Log and structured report:
`/tmp/umstack-browser-final-audit.log` and
`/tmp/umstack-browser-final-audit.json`. The snapshot is runtime proof of the
tested checkout state, not a claim that future concurrent changes are verified.
