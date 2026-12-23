# Development and verification

Use Node 24 (minimum 24.15.0) or Node 26 and the native pnpm version pinned in the root `package.json`. CI runs on both Node majors. pnpm 12 is a native executable; older Corepack launchers that assume `bin/pnpm.cjs` cannot invoke it. Install the native release using the [pnpm installation instructions](https://pnpm.io/installation); CI uses `pnpm/action-setup@v6`.

```sh
pnpm install --frozen-lockfile --strict-peer-dependencies
pnpm docs:components --check
pnpm build
pnpm typecheck
pnpm test
pnpm exec playwright install chromium
pnpm test:e2e --workers=4
pnpm -r outdated --format json
pnpm audit
```

`pnpm build` verifies every exported runtime/declaration path after building all packages. The core CSS aggregate includes all component styles and preflight stays available separately. Angular uses `ngc` for strict template checking and publishes the result of partial compilation. Other TypeScript packages use TypeScript 7 `tsc` for declarations where applicable. The Svelte packager and Vue declaration tooling handle their own framework files and use the `@typescript/typescript6` compiler API.

`pnpm typecheck` builds core first so fresh checkouts do not depend on stale declarations, and includes the playground. Svelte runs its native TypeScript mode against `src`, with warnings treated as failures. Generated `.svelte-check`, `.svelte-kit`, and `dist` output are not source inputs.

Unit tests cover core helpers, actual Remix rendering through `@remix-run/component`, and Web Components in jsdom. The Remix setup supplies jsdom's missing `adoptedStyleSheets` array; it does not mock rendering or event handling. These tests do not prove browser layout. Playwright exercises the built Web Components in the real Chromium playground.

Angular's package tests reflect the built component metadata and inspect the emitted declarations. Playwright also runs published Angular components in a consumer template and checks Checkbox paint, Textarea length attributes, and Tooltip placement in light and dark themes. [Angular browser checks](../e2e/angular-metadata-visual.spec.ts)

The HeroUI parity audit is intentionally unfinished. See [heroui-parity.md](heroui-parity.md) for the remaining component, adapter, and behavioral work.

## Application test coverage checkpoint: 2026-11-20

Added 11 cases for CLI help in an isolated filesystem, playground locale fallback and catalog
translation, MCP setup metadata and independent server catalogs, SearchInput lifecycle and native
form values, and Stepper cancellation and keyboard handling. Workspace typecheck, all 1,482
workspace tests, and 16 release-helper tests passed on Node 26.10.0. Browser layout, native
interactions, and the unfinished adapter features in the parity audit remain outside these checks.

The November 22 component-guide work resolved the MCP wildcard barrel regression. The built
catalog now discovers EmptyState, Stat, CopyButton, SearchInput, Stepper, StepperItem, and NavLink
across all adapters. The catalog test checks their adapter coverage and validates the published
paths and source payloads. [Catalog tests](../packages/mcp/test/catalog.test.ts)

## Verified checkpoint: 2026-09-06

- Frozen strict-peer installation: passed.
- Full build: passed; all 742 manifest runtime/declaration paths exist.
- Workspace typecheck: passed; Svelte reports zero errors and zero warnings.
- Unit tests: 453 passed (9 core, 9 Remix, 435 Web Component tests).
- Chromium E2E: 97 passed across the existing demos plus Form and Pagination.
- Direct dependency update check: empty outdated report.
- Dependency audit: zero known vulnerabilities.

These checks cover this checkpoint. They do not establish the unfinished HeroUI parity or runtime coverage of every framework adapter.

## CheckboxGroup checkpoint: 2026-09-06

- Full workspace build and typecheck: passed; all 747 runtime/declaration paths exist, with zero Svelte diagnostics.
- Unit tests: 476 passed (14 core, 18 Remix, 444 Web Components), including 23 additional selection/validation/form/lifecycle regressions.
- Chromium E2E: 100 passed, including three CheckboxGroup interaction workflows. The seven Checkbox/CheckboxGroup tests also pass against the final checkbox state fixes.
- Added an actual unchecked demo assertion and verified that an indeterminate checkbox keeps its visual and accessible state consistent after a click.
- Remaining framework adapters and the broader component/interaction backlog are recorded in the parity audit.

The dependency/install audit above belongs to the preceding checkpoint; this follow-up adds no dependencies.

## Menu/Listbox checkpoint: 2026-09-06

- Full workspace build and typecheck: passed; all 747 runtime/declaration paths exist, with zero Svelte errors or warnings.
- Unit tests: 516 passed (20 core, 31 Remix, 465 Web Components), including 40 additional collection state, keyboard, lifecycle, and controlled-rendering regressions.
- Chromium E2E: 106 passed, including six new Listbox/Menu workflows for activation, selection, keyboard navigation, disabled options, ranges, typeahead, and close requests.
- Browser checks caught a decorative checkmark leaking into accessible item names; the final indicator is drawn with CSS borders and keeps the name stable.
- Native components retain state and content across reconnects; focus survives in-place updates and recovers after item removal or asynchronous population. Unit tests cover these lifecycle contracts; E2E covers the interactive demos.
- These changes add no dependencies. Collection behavior in the remaining adapters and Select/Autocomplete/Table is still part of the active parity backlog.

## Layout and shared helper checkpoint: 2026-09-06

- Full workspace build and typecheck: passed; all 747 runtime/declaration paths exist, with zero Svelte errors or warnings.
- Unit tests: 539 passed (38 core, 33 Remix, 468 Web Components), including 23 new helper, layout, lifecycle, and mixin regressions.
- Chromium E2E: 109 passed using `pnpm test:e2e --workers=4 --reporter=line`. Three new workflows check actual 24px/40px spacer gaps, bounded vertical scrolling with keyboard navigation and content updates, numeric shadow sizes, and horizontal LTR/RTL masks.
- jsdom tests supply ResizeObserver stubs for observation and cleanup contracts. Actual dimensions and CSS masks are verified in Chromium.
- Upload filtering and toast countdown helpers have unit coverage; component integration and their browser workflows remain in the parity backlog. This checkpoint adds no dependencies.

## Upload and Toast checkpoint: 2026-09-06

- Full workspace build: passed; all 747 runtime/declaration entry points exist.
- Workspace typecheck: passed, including a final `pnpm -r run typecheck` against the rebuilt core. Svelte reports zero errors and warnings.
- Unit tests: 553 passed (41 core, 38 Remix, 474 Web Components), including 14 additional controller, timing, callback, validation, and lifecycle regressions.
- Chromium E2E: 115 passed with `pnpm test:e2e --workers=4 --reporter=line`. Six new workflows cover upload FormData, required/reset behavior, rejected replacements, size/count limits, actual DataTransfer drops, disabled inputs, reconnects, toast timing/hover/focus, persistence, pointer dismissal, and focus return.
- The first browser run exposed the playground header intercepting toast pointer events. The final Web/Remix regions use the native popover top layer; the complete browser suite passes with real pointer interaction.
- Unit file-transfer and top-layer stubs isolate jsdom's missing APIs; only Chromium establishes actual file serialization, layout, and pointer reachability.
- Added component API docs. The shared behavior now reaches Web and Remix; other adapters and the broader parity backlog remain unfinished. No dependencies changed in this checkpoint.

## Date primitives checkpoint: 2026-09-06

- Frozen strict-peer installation: passed after adding `@internationalized/date` 3.12.4.
- Full workspace build: passed; all 759 runtime/declaration entry points exist, including new Calendar/DateInput and Remix DatePicker subpaths.
- Workspace typecheck: passed, including a final `pnpm -r run typecheck` against rebuilt core. Svelte reports zero errors and warnings.
- Unit tests: 565 passed (53 core, 45 Remix, 467 Web Components). The date suite now has 35 focused state/rendering/form/lifecycle tests, replacing the previous DatePicker smoke tests with behavior assertions.
- Chromium E2E: 121 passed with `pnpm test:e2e --workers=4 --reporter=line`, including six new workflows for Calendar, DateInput, and DatePicker.
- Browser tests found and verified fixes for incremental leap-year entry, focus movement within a native popup, and native reset timing. Remix tests also caught selection reclaiming focus after popup dismissal.
- Unit tests stub jsdom's missing popover APIs. Chromium verifies actual top-layer visibility, pointer selection, native form submission/reset, focus return, outside dismissal, and tabbing out.
- Direct dependency update report: empty. Dependency audit: zero known vulnerabilities.
- Added API docs and demos. The new shared date behavior reaches Web and Remix; remaining adapters, date customization, and broader HeroUI parity work remain in the parity audit.

## Autocomplete checkpoint: 2026-09-06

- Full workspace build: passed; all 765 runtime/declaration entry points exist. A final Web build verifies explicitly typed custom-renderer declarations.
- Workspace typecheck: passed with zero Svelte errors and warnings.
- Unit tests: 588 passed (62 core, 51 Remix, 475 Web Components), adding 23 state, rendering, callback, form, virtualization, and lifecycle regressions. Existing Autocomplete smoke assertions now check semantic form values and the accessible selector.
- Chromium E2E: 127 passed with `pnpm test:e2e --workers=4 --reporter=line`, including six new Autocomplete/MultiAutocomplete workflows. A focused follow-up verifies the final virtualized option is fully within the viewport before pointer selection.
- Browser coverage includes accent-insensitive filtering, disabled-option skipping, named sections, single/repeated FormData values, required/reset behavior, async response replacement, tag removal/focus, readonly states, popup dismissal, and a 1,000-item list rendered with fewer than 20 option nodes.
- jsdom tests stub native popover visibility; Chromium establishes actual top-layer interaction, focus, scrolling, and native form reset timing.
- Added docs, demos, and export entry points, and corrected the old standalone MultiAutocomplete claim against local HeroUI source and current documentation. Web and Remix share the new behavior; remaining adapters and documented parity work remain open.
- No dependencies changed in this checkpoint. The preceding dependency audit remains the latest recorded dependency check.

## Web dialog checkpoint: 2026-09-06

- Full workspace build: passed; all 765 runtime/declaration entry points exist.
- Workspace typecheck: passed, including a final `pnpm -r run typecheck` against the rebuilt packages. Svelte reports zero errors and warnings.
- Unit tests: 612 passed (62 core, 51 Remix, 499 Web Components), including 24 new parameterized dialog lifecycle regressions.
- Chromium E2E: 133 passed with `pnpm test:e2e --workers=4 --reporter=line`. Six new Web workflows cover Modal, Drawer, and AlertDialog with actual pointer clicks, native validation/submission, initial focus, content preservation, inert page controls, dismissal policies, and focus restoration.
- The first browser run exposed an incorrect test assumption about immediate Tab wrapping. A plain native Chromium dialog reproduced the same browser-chrome focus stop; the final tests permit native traversal and verify that outside page controls remain inert until closing.
- jsdom dialog methods are stubbed only for lifecycle/event contracts. Chromium establishes native top-layer, focus, pointer, validation, and layout behavior using the shipped Web components and CSS.
- Added Web dialog API docs, including automatic accepted-request closing, cancelable requests, return values, and AlertDialog's explicit-action defaults. The shared controller is integrated with Web; other adapters and the broader parity backlog remain open. No dependencies changed.

## Avatar and User checkpoint: 2026-09-06

- Full workspace build: passed; all 765 runtime/declaration entry points exist.
- Workspace typecheck: passed against the final rebuilt packages using `pnpm -r run typecheck`. Svelte reports zero errors and warnings.
- Unit tests: 636 passed (71 core, 57 Remix, 508 Web Components), including 24 new initials, image lifecycle, User composition, group overflow, and padded autocomplete viewport regressions.
- Chromium E2E: 139 passed with `pnpm test:e2e --workers=4 --reporter=line`. Six new workflows verify actual loading/error/cached image behavior, source recovery, visible fallbacks, preserved links/focus, rich User slots, avatar group expansion, accessible counts, RTL overlap, and grid layout.
- The first browser run exposed the playground's unlayered reset overriding component spacing. Moving it to the base layer restored the component margin/padding rules and exposed a virtualized Autocomplete viewport calculation that omitted popup padding. The shared controller now uses actual viewport dimensions, and the existing full-visibility/pointer-selection regression passes.
- Image events and cached state are simulated in unit tests; Chromium establishes real loading and decoding against a checked-in SVG asset. No external portrait service is needed for these workflows.
- `pnpm outdated -r`: no outdated direct dependencies reported. `pnpm audit --audit-level=low`: no known vulnerabilities found. No dependencies changed in this checkpoint.
- Added API docs and User/Avatar demos. Other adapter integrations, group-wide appearance inheritance, custom count rendering, slot styling, and the broader parity backlog remain open.

## Remix dialog checkpoint: 2026-09-06

- Frozen strict-peer installation: passed after declaring the playground's Remix workspace dependency and existing `@remix-run/component` 0.7.0 runtime.
- Full workspace build: passed; all 765 runtime/declaration entry points exist.
- Workspace typecheck: passed with `pnpm -r run typecheck` against the final rebuilt packages. Svelte reports zero errors and warnings.
- Unit tests: 663 passed (71 core, 84 Remix, 508 Web Components), including 27 new Remix dialog regressions for controlled/default-open state, guards, callbacks, native form return values, rejected native closes, reopening, labels, preservation, and cleanup.
- Chromium E2E: 152 passed with `pnpm test:e2e --workers=4 --reporter=line`. Thirteen new workflows run the actual Remix runtime and Web AlertDialog example. They verify native validation, accepted/rejected controlled requests, current styling/callbacks, backdrop hit testing, nested default-open focus restoration, native-close rejection/reopening, and cleanup while navigating away from an open dialog.
- Existing Web Drawer tests now select their explicit example and use real pointer clicks, including close/focus restoration. The initial browser run exposed their former generic-first-dialog selector after the Remix example was added.
- jsdom stubs native dialog methods for state/event tests. Chromium establishes actual modal focus, top-layer behavior, form validation, pointer interaction, and route teardown.
- `pnpm outdated -r`: no outdated direct dependencies reported. `pnpm audit --audit-level=low`: no known vulnerabilities found.
- The controller now covers Web and Remix dialogs. Other adapter integrations and the wider component/parity backlog remain open.

## Vue/Svelte Pagination checkpoint: 2026-09-06

- Frozen strict-peer installation: passed. The playground declares Vue/Svelte runtimes and the Svelte compiler/checker; both adapters declare their runtime-test dependencies. All use the current versions already adopted in this workspace.
- Full workspace build: passed; all 770 runtime/declaration entry points exist. Vue and Svelte Pagination subpath imports also run in the browser demos.
- Workspace typecheck: passed with `pnpm -r run typecheck` against rebuilt packages. Vue/Svelte checks now include their runtime-test fixtures and the common contract tests. The playground also checks its Svelte example using `svelte-check --tsgo`; both Svelte checks report zero errors and warnings.
- CI now builds before typechecking because playground imports resolve to the adapters' emitted package entry points. Build, typecheck, unit, and browser gates remain enabled.
- Unit tests: 695 passed (75 core, 84 Remix, 508 Web Components, 14 Vue, 14 Svelte). The final Vue/Svelte suites were rerun after fixture/typecheck setup corrections. These are real framework mounts in jsdom, including controlled rejection, model events, snippets/slots, changing page windows, focus, form safety, callbacks, and keyboard cancellation.
- Chromium E2E: 160 passed with `pnpm test:e2e --workers=4 --reporter=line`. Eight new Vue/Svelte workflows verify pointer interactions, controlled acceptance/rejection, custom jumps/content, compact live summaries, disabled controls, RTL physical order/chevrons/keys, shared colors/radii, and route teardown. The three existing Web Pagination workflows also pass.
- The first focused browser run exposed an unlayered playground rule overriding component button colors and radii. Scoping it to demo controls fixed the actual rendering; the full suite passed afterward.
- Vue/Svelte demos load on demand, keeping the main production chunk below Vite's warning threshold. Explicit [Vue compile-time flags](https://vuejs.org/api/compile-time-flags.html) remove the runtime configuration warning.
- `pnpm outdated -r`: no outdated direct dependencies reported. `pnpm audit --audit-level=low`: no known vulnerabilities found.
- This adds two Pagination adapters and strengthens their behavior; Angular/Solid/React Pagination, the remaining CheckboxGroup/date/collection adapters, and broader HeroUI parity remain open in `docs/heroui-parity.md`.

## Vue/Svelte CheckboxGroup checkpoint: 2026-09-06

- Frozen strict-peer installation: passed. No dependency versions changed; `pnpm outdated -r` reported no outdated direct dependencies, and `pnpm audit --audit-level=low` found no known vulnerabilities.
- Full workspace build: passed; all 775 runtime/declaration entry points exist, including Vue/Svelte CheckboxGroup subpaths and exported props. Both demos load their real package entry points on demand.
- Workspace typecheck: passed with `pnpm -r run typecheck`. Vue checks include the new contract/standalone tests; Svelte and the playground report zero errors and warnings with `svelte-check --tsgo`.
- Unit tests: 734 passed (75 core, 84 Remix, 508 Web Components, 34 Vue, 33 Svelte). The 39 new tests cover grouped and standalone selection, model/binding ownership, synchronous native validation, repeated FormData, controlled and cancelled resets, readonly guards, mixed state, custom content, current callbacks, nested contexts, dynamic children, and appearance inheritance.
- Focused Chromium CheckboxGroup tests: 15 passed (12 new Vue/Svelte workflows plus 3 existing Web workflows). They use actual native form submission, validation focus, keyboard activation, reset cancellation, dynamically mounted checkboxes, and computed layout/radii. Required legends expose their visible asterisk in the accessible name; selectors match that name explicitly.
- Full Chromium E2E rerun: 172 passed with `pnpm test:e2e --workers=4 --reporter=line --trace=retain-on-failure`.
- The first full run passed 171 tests and failed the existing MultiAutocomplete form workflow at `e2e/autocomplete.spec.ts:95`: Lviv's selected tag was visible, but the saved output was `Saved: kyiv` instead of `Saved: kyiv, lviv`. Eight targeted repeats and the full traced rerun passed without changing Autocomplete or its test. The cause remains unconfirmed and the issue remains open; no source fix is claimed. Initial log: `/tmp/umstack-checkbox-group-e2e.log`; repeats: `/tmp/umstack-checkbox-group-autocomplete-repro.log`; final run: `/tmp/umstack-checkbox-group-e2e-final.log`.
- The Svelte standalone reset fixture now checks the bound state directly and keeps its status output outside the form. Native form reset replaces an output element's contents, which otherwise obscured the correctly updated binding in that fixture.
- Angular/Solid/React CheckboxGroup adapters, remaining date/collection work, and broader parity gaps remain open.

## Autocomplete callback submission checkpoint: 2026-09-06

- Revisited the intermittent MultiAutocomplete later-submit failure with bounded event diagnostics. Before changing production code, 30 targeted repeats passed (`/tmp/umstack-autocomplete-investigation.log`), followed by all 172 existing Chromium tests (`/tmp/umstack-autocomplete-full-investigation.log`). This does not prove the intermittent defect fixed. The original workflow now attaches its pointer/focus/selection/form event sequence, selected keys, and native input values on failure.
- A separate deterministic Web regression failed before the fix: FormData read inside selection callbacks lagged by one selection. For selecting Cake, removing Café, and clearing, it observed `[cafe]`, `[cafe, cake]`, and `[cake]` instead of `[cafe, cake]`, `[cake]`, and `[]`. Baseline: `/tmp/umstack-autocomplete-callback-baseline.log`.
- Shared state changes now finish before consumer notifications. The browser controller synchronizes native input values, repeated hidden keys, and validity before those callbacks and removes the subscription on disconnect. Controlled owner updates preserve accepted values and typing drafts.
- Unit tests: 746 passed (79 core, 88 Remix, 512 Web Components, 34 Vue, 33 Svelte). The 12 new regressions cover completed callback state, subscription ordering/disposal, controlled acceptance/rejection, synchronous result replacement, immediate native submission, removal/clear validation, and custom text. Log: `/tmp/umstack-autocomplete-unit-final.log`.
- Focused Chromium tests: 10 passed. Full Chromium suite: 176 passed with `pnpm test:e2e --workers=4 --reporter=line --trace=retain-on-failure`. Four new workflows exercise actual Web/Remix auto-save examples, callback-triggered native submission, pointer/keyboard selection, repeated keys, removal, clearing, validity/focus, and reset without additional submission. Logs: `/tmp/umstack-autocomplete-e2e-focused.log`, `/tmp/umstack-autocomplete-e2e-final.log`.
- `pnpm build` passed and verified all 775 package entry points/declarations. The initial build caught a playground type import from an undeclared direct dependency; the example now uses the existing public Remix type export. Final log: `/tmp/umstack-autocomplete-build-final.log`.
- Workspace typecheck passed with `pnpm -r run typecheck`; Svelte and playground checks report zero errors/warnings. The changed E2E spec and diagnostics helper also pass a focused `tsgo --ignoreConfig --noEmit --skipLibCheck --target ES2022 --module NodeNext --moduleResolution NodeNext` check. Logs: `/tmp/umstack-autocomplete-typecheck.log`, `/tmp/umstack-autocomplete-e2e-types.log`.
- No dependency versions changed. `pnpm outdated -r` reported no outdated direct dependencies; `pnpm audit --audit-level=low` found no known vulnerabilities. Logs: `/tmp/umstack-autocomplete-outdated.log`, `/tmp/umstack-autocomplete-audit.log`.
- Remaining adapters, component/behavior gaps, and the earlier intermittent later-submit failure remain open in `docs/heroui-parity.md`.

## Solid Pagination and CheckboxGroup checkpoint: 2026-09-06

- Added Solid Pagination and CheckboxGroup using existing shared core state/control models. Added props, barrel/subpath exports, actual Solid playground demos, and a Vitest runner with the Solid compiler and browser runtime conditions. Solid typechecks now include runtime fixtures and shared contract tests.
- Repaired standalone Solid Checkbox initialization, controlled native restoration, readonly activation, dynamic mixed state, reset/cancellation, and current native/bound-data handlers. Group context supplies selection, form names, native validity, helper associations, disabled/readonly state, and appearance; synchronization occurs before group value callbacks.
- A new custom-label lifecycle test failed because the label component mounted twice (`/tmp/umstack-solid-label-baseline.log`). Using Solid's [children resolver](https://docs.solidjs.com/reference/component-apis/children) fixes repeated child creation; the regression verifies one mount and one cleanup. The implementation also follows the documented [bound event-handler forms](https://docs.solidjs.com/concepts/components/event-handlers).
- Unit tests: 782 passed (79 core, 88 Remix, 512 Web Components, 34 Vue, 33 Svelte, 36 Solid). Solid runs all 12 shared Pagination and 16 shared CheckboxGroup contracts plus eight adapter-specific content/event/standalone regressions. These mount actual Solid components in jsdom. Final log: `/tmp/umstack-solid-unit-final.log`.
- Focused Chromium Solid tests: 10 passed. Final full Chromium suite after the label fix: 186 passed with `pnpm test:e2e --workers=4 --reporter=line --trace=retain-on-failure`. The ten additional Solid workflows verify controlled acceptance/rejection, pointer/keyboard selection, RTL layout/focus, clamping/looping/disabled controls, form serialization/validation/reset, readonly behavior, dynamic mixed-state children, shared styles, and route teardown. Logs: `/tmp/umstack-solid-e2e-focused.log`, `/tmp/umstack-solid-e2e-final.log`.
- Full workspace build passed and verified 783 runtime/declaration entry points. Solid's existing Autocomplete and DatePicker had build entries but lacked public subpaths; both now export their existing runtime and declarations. The new Solid demos load on demand with a dedicated JSX compiler include. Final build: `/tmp/umstack-solid-build-final.log`.
- Workspace typecheck passed; Solid source/tests and the playground were checked again after the label fix. Svelte/playground checks report zero errors and warnings. The two expanded E2E files also pass focused `tsgo` checking. Logs: `/tmp/umstack-solid-workspace-types.log`, `/tmp/umstack-solid-types-final.log`, `/tmp/umstack-solid-e2e-types.log`.
- Frozen strict-peer installation passed. Added explicit Solid runtime/compiler dependencies to the playground and jsdom to the Solid test package at the versions already used in the workspace. No existing dependency versions changed; `pnpm outdated -r` reported no outdated direct dependencies, and `pnpm audit --audit-level=low` found no known vulnerabilities. Logs: `/tmp/umstack-solid-frozen.log`, `/tmp/umstack-solid-outdated.log`, `/tmp/umstack-solid-audit.log`.
- Angular/React Pagination and CheckboxGroup, remaining date/collection adapters and behavior gaps, and the earlier intermittent MultiAutocomplete later-submit failure remain open. Restoring Solid's older date/autocomplete subpaths does not establish their behavioral parity.
