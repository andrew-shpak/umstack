# HeroUI Parity Audit

Shared CSS enhancements are tracked separately in [modern CSS adoption](components/modern-css.md).
They improve native accordion motion, scrolling stability, and text wrapping without changing adapter API coverage.

This document compares the current Umstack library surface against the HeroUI component and docs surface in `/Users/andrewshpak/Workspace/Github/heroui`.

## Baseline

The original inventory below reflects the local HeroUI reference, not a claim
that these names or counts match the current website. The 2026-11-13 follow-up
also checks the current official documentation and records the API differences.

Local sources inspected:
- `packages/core/src/css`
- `packages/web/src/elements`
- `packages/react/src`
- `packages/remix/src`
- `playground/src/previews.ts`
- `e2e/*`

HeroUI sources inspected:
- `packages/components/*`
- `apps/docs/content/components/*`

Parity target:
- Behavioral parity, not strict HeroUI API cloning
- Preserve current Umstack naming where possible
- Match documented user-facing features, variants, styles, and behaviors

## Component Inventory

Shared surface already present in Umstack and HeroUI:
- `accordion`
- `alert`
- `autocomplete`
- `multi-autocomplete` (Remix and Web Components)
- `avatar`
- `badge`
- `breadcrumbs`
- `button`
- `card`
- `calendar` (Remix and Web Components)
- `checkbox`
- `checkbox-group` (Remix, Web Components, Vue, Svelte, and Solid)
- `chip`
- `code`
- `date-input` (Remix and Web Components)
- `date-picker`
- `divider`
- `drawer`
- `dropdown`
- `form`
- `image`
- `input`
- `input-otp`
- `kbd`
- `link`
- `listbox`
- `menu`
- `modal`
- `navbar`
- `number-input`
- `popover`
- `progress`
- `radio`
- `scroll-shadow`
- `select`
- `skeleton`
- `slider`
- `snippet`
- `spacer`
- `spinner`
- `switch`
- `table`
- `tabs`
- `toast`
- `tooltip`
- `user`

Names present only in Umstack relative to that local reference:
- `alert-dialog`
- `progress-circle`
- `textarea`
- `toggle-button`
- `upload`

The original missing component-family checkpoint (Calendar, DateInput, MultiAutocomplete) now has Web and Remix exports. Remaining adapters still require these additions. The local HeroUI checkout has no standalone MultiAutocomplete package; current HeroUI documents multiple selection within Autocomplete, which informs our shared implementation.

## Highest-Priority Gaps

### Mobile presentation

Shared component styles now constrain narrow containers and viewport-bound
overlays, wrap or locally scroll dense content, and enlarge compact controls for
coarse pointers. Vue, Svelte, and Angular autocomplete/date-picker activation
uses click events so touch and keyboard activation do not depend on mouse-down.
The playground has collapsible mobile navigation and a narrow Button example.
See [mobile layout guidance](components/mobile.md) for consumer constraints and
the verification boundary. Source and DOM regressions do not establish browser
layout, virtual-keyboard, safe-area, or native top-layer behavior; cross-adapter
behavioral gaps below remain open.

### Missing component families

The originally identified missing families are implemented in Web and Remix. Finish the remaining framework adapters and their runtime tests; this is still required for the original cross-framework scope.

### Existing components with major behavioral gaps

| Component | Current local signal | Main missing HeroUI behaviors |
| --- | --- | --- |
| `select` | local preview has 5 sections vs HeroUI 35 examples | multiple selection, chips, sections, disabled keys, render value, async loading, virtualization, open-state control |
| `autocomplete` | shared Web/Remix state, seven demos, and six MultiAutocomplete demos, including native auto-save | remaining adapters, scroll-indicator customization, richer overlay placement |
| `table` | local preview has 3 sections vs HeroUI 26 examples | sorting, controlled selection, row actions, async pagination, load-more, virtualization, wrapper/header variants |
| `date-picker` | Web/Remix now compose Calendar and DateInput; six preview sections | presets, range selection, custom calendar slots, controlled popup state, propagation to other adapters |
| `slider` | local preview has 2 sections vs HeroUI 27 examples | range mode, vertical mode, marks, tooltips, formatting, visible steps, hide thumb/value |
| `input` | local preview has 6 sections vs HeroUI 22 examples | start/end content, richer validation states, built-in and server validation flows, password affordances |
| `number-input` | local preview has 8 sections vs HeroUI 24 examples | clear button, formatted values, wheel behavior, validation lifecycle, start/end content parity |
| `accordion` | local preview has 4 sections vs HeroUI 17 examples | custom indicators and start content; Web/Remix now support controlled/default expanded keys, disabled keys, and empty-selection guards |
| `breadcrumbs` | local preview has 6 sections vs HeroUI 15 examples | collapsing, ellipsis customization, menu type, routing helpers, start/end content |
| `navbar` | local preview has 5 sections vs HeroUI 12 examples | controlled mobile menu, hide on scroll, active item customization, richer menu compositions |
| `modal` | local preview has 1 section vs HeroUI 12 examples | backdrop variants, non-dismissable mode, overflow behavior, custom motion and style hooks |
| `drawer` | local preview has 1 section vs HeroUI 8 examples | size matrix, placements, backdrop options, form flow, non-dismissable mode |
| `toast` | local preview has 1 section vs HeroUI 9 examples | placement matrix, close behavior, radius, variants, custom close icon/styles |

### Existing components with moderate gaps

These already cover core use cases but still miss notable HeroUI options:
- `textarea`: autosize toggles, controlled patterns, clear button parity
- `input-otp`: allowed keys, password mode, richer form/validation coverage
- `dropdown`: sections, shortcuts, selection modes, backdrop/style hooks; Menu now has sections, selection, and keyboard behavior in Remix/Web, with styling and overlay integration still pending
- `popover` and `tooltip`: controlled state, offset, custom motion, richer content hooks
- `tabs`: dynamic tabs, vertical placement, radius coverage, icon and form scenarios
- `avatar`, `badge`, `chip`, `card`, `image`, `snippet`, `spinner`, `switch`, `link`, `user`: mostly parity backlog in variants, slot content, and composition demos

## Cross-Cutting Gaps

### Shared field-state parity

HeroUI repeatedly demonstrates the same field behaviors across `input`, `textarea`, `number-input`, `select`, `autocomplete`, `date-input`, `date-picker`, and `input-otp`.

Needed shared capabilities:
- `validationState` support beyond just `errorMessage`
- consistent `description` and helper text rendering
- `readOnly`, `required`, `disabled`, and clear-button parity
- `startContent` and `endContent` support across all input-like controls
- consistent controlled and uncontrolled value handling

Notes from current code:
- `packages/core/src/css/input.css` already supports `data-validation-state="valid|warning|invalid"`.
- `packages/web/src/elements/um-input.ts` already exposes `validation-state`.
- Remix `Input` was missing that prop and has been updated in this slice.

### Shared collection parity

HeroUI uses the same collection features across `listbox`, `menu`, `select`, `autocomplete`, `table`, and `multi-autocomplete`.

Needed shared capabilities:
- sections
- disabled keys and disabled items
- single and multiple selection
- controlled selection state
- async loading and empty states
- optional virtualization

### Demo and test coverage

The previously missing User and AlertDialog families now have dedicated Web E2E workflows. Avatar/User image recovery, rich content, and group layout are also covered. Web AlertDialog has native dialog workflows alongside Modal and Drawer. Many older specs remain smoke-heavy and need interaction assertions. Calendar/DateInput/DatePicker, Autocomplete/MultiAutocomplete, Listbox/Menu, ScrollShadow/Spacer, and Toast/Upload now have focused interaction or layout workflows; the follow-up checkpoints below describe their scope. Runtime coverage outside Web and Remix remains thin.

## Recommended Execution Order

1. Build a parity matrix issue or checklist from this document and map every shared component to HeroUI example filenames.
2. Finish shared field-state parity for input-like controls.
3. Build shared collection primitives and refactor `select`, `autocomplete`, `listbox`, `menu`, and `table` onto them.
4. Add `checkbox-group` and `pagination`.
5. Split date primitives into `calendar` and `date-input`, then deepen `date-picker`.
6. Add `multi-autocomplete`.
7. Backfill demos and e2e coverage after each component family lands.

## Delivery status - 2026-09-06

Completed and verified in this checkpoint:
- Updated every workspace dependency to its current published release and pnpm to 12.3.4. Native checks use the latest `@typescript/native-preview` (`tsgo`). Vue/Svelte/declaration tooling still needs the upstream-supported `@typescript/typescript6` JavaScript compiler API; it is explicitly installed under the `typescript` alias rather than forcing unsupported TypeScript 7 APIs.
- Added Pagination to core, Remix, and Web Components with bounded page windows, controlled/uncontrolled Remix state, previous/next and ellipsis navigation, keyboard navigation, compact mode, disabled state, and looping. Added API docs and a live playground demo. Pagination remains to be added to the other framework adapters.
- Completed the existing Form and ripple work: cancellable Web Component submits, submitter-aware FormData, native validation/reset, form-state preservation, public ripple entry point and types, and regression tests.
- Added Remix Input regression tests and accessible label/helper associations. Web Input keeps typed values, focus, and selection while validation props change.
- Fixed stale E2E selectors using exact demo section headings, and strengthened disabled-switch coverage. Added Form and Pagination E2E workflows.
- Fixed all 43 original Svelte diagnostics by associating labels, correcting interactive semantics, and making derived state reactive. The Svelte source check now fails on warnings and excludes generated output.
- Fixed missing Angular declarations, missing Svelte declaration output, declaration files erased by bundling, incomplete CSS aggregation, and absent Form/Listbox/Menu/Toast subpath exports. The build now checks every manifest entry point against emitted files.
- Updated CI actions and Node 24; corrected publishing to target the actual workspace packages instead of the private root package.

Remaining work required by the active objective:
- Complete Calendar, DateInput, and MultiAutocomplete in the remaining adapters; Web/Remix now have exports, API docs, demos, and behavior tests.
- Complete CheckboxGroup in Angular and React; core, Remix, Web, Vue, Svelte, and Solid now cover grouped selection, validation, form serialization/reset, child styles, disabled/readonly behavior, and dynamic children.
- Complete Pagination in Angular and React. Vue/Svelte/Solid now have runtime coverage, content customization, semantic colors/radii, labels, and configurable jumps; Web/Remix now share labels, configurable jumps, colors/radii, and focus recovery; finish variants/cursor animation and Web custom content.
- Deepen interaction assertions in the existing smoke-heavy specs; the formerly missing User and AlertDialog families now have dedicated Web workflows. Listbox, Menu, Toast, and Upload now have interaction workflows for their current features; ScrollShadow and Spacer have browser layout regressions.
- Expand Remix and other adapter runtime unit coverage beyond the first Form/Input/Pagination tests.
- Address the existing behavioral gaps and shared field/collection contracts identified above; a green current suite is not evidence of full HeroUI parity.
- Investigate the intermittent MultiAutocomplete form failure observed during the Vue/Svelte CheckboxGroup checkpoint: the Lviv tag was visible before submit, but the output contained only Kyiv. Additional diagnostic repeats have not reproduced it; the test now attaches its pointer, focus, selection, and form event sequence on failure. A separately reproduced callback-time serialization defect is fixed, but it does not explain this later-submit failure. Evidence and commands are in `docs/verification.md`.

Verification commands and environment notes are recorded in `docs/verification.md`.

### Vue/Svelte Pagination follow-up

Read the local HeroUI Pagination implementation, control model, tests, and controlled/custom-content examples. Added Vue and Svelte Pagination exports, public types, and the first runtime unit runners for both adapters. A shared contract suite mounts the actual framework components and verifies controlled acceptance/rejection, current callbacks, initial values, dynamic totals/windows, ellipsis jumps, RTL keyboard navigation, disabled behavior, compact focus recovery, native form safety, and localization. Adapter-specific tests cover Vue model events and scoped slots, Svelte snippets, and consumer keyboard cancellation; type checks include the fixtures and tests.

Both adapters use shared core control descriptors, support size/color/radius and class customization, and retain native buttons around custom content. Added real Vue/Svelte demos and browser workflows for pointer/keyboard interactions, live summaries, layout, styles, and route cleanup. The demos load on demand. Browser verification found a generic playground button rule overriding component appearance; it now styles only demo controls.

The API is documented in `docs/components/pagination.md`. Remaining Pagination adapters and broader CheckboxGroup/date/collection gaps are still open.

### CheckboxGroup follow-up

Compared the local HeroUI checkbox group source, usage/controlled/invalid demos, and group tests. Added the missing family to core, Remix, and Web Components, with accessible legends/helper text, native and ARIA validation, custom validators, shared appearance, controlled/uncontrolled selection, repeated FormData values, reset, and one change notification per interaction. Added the API reference and four live demo sections.

Fixed standalone checkbox selection loss on attribute changes/reconnects, preserved custom label markup, prevented readonly changes, and made Remix indeterminate and controlled values update correctly. Regression coverage includes dynamic children, cancelled and controlled resets, readonly keyboard interaction, disabled children, and group layout.

### Vue/Svelte CheckboxGroup follow-up

Read the local HeroUI CheckboxGroup component, state/context implementation, and required/custom validation/controlled tests. Added CheckboxGroup exports and public props in Vue/Svelte, backed by `CheckboxGroupState` and typed framework contexts. Native validity updates synchronously across children before uncontrolled callbacks; reactive snapshots supply current group selection, appearance, helper associations, and validation. Controlled groups wait for owner props, and native resets preserve controlled ownership or restore initial uncontrolled defaults without user-change events.

Added common runtime contract tests for selection, repeated FormData, immediate validation, readonly/disabled behavior, form inheritance, custom/server validation, cancelled resets, dynamic children, nested groups, and explicit child style overrides. Added standalone checkbox tests for Vue models, Svelte bindings/defaults, readonly guards, indeterminate properties, reset, and custom icons. The playground now has actual Vue/Svelte forms with browser workflows for these behaviors and layout.

Angular and React group adapters, broader field/collection contracts, and the rest of the parity backlog remain open.

### Solid Pagination and CheckboxGroup follow-up

Reviewed local HeroUI Pagination controls/custom rendering and CheckboxGroup state/context behavior. Added Solid Pagination and CheckboxGroup using the shared core models, typed props, package subpaths, and real Solid rendering. Pagination retains keyed buttons, current callbacks, controlled ownership, compact summaries, custom content/labels/jumps, and keyboard/focus behavior. CheckboxGroup supplies reactive context to wrapped/dynamic children, synchronizes native values and validation before callbacks, handles reset/cancellation, and inherits form validation and group appearance.

Repaired Solid Checkbox's ignored `defaultChecked`, readonly activation, controlled native restoration, mixed-state updates, and form reset. It now supports group context, custom icon content, `onValueChange`, native input attributes/ref, and current function/bound-data event handlers. A failing resource-lifecycle regression exposed custom label components mounting twice; resolving label content once also fixes that defect. Added the Solid runtime test runner and reused both shared framework contract suites, with separate Solid content/event/standalone tests. Added actual Solid playground demos and included them in the existing framework browser workflows.

The Solid package built Autocomplete and DatePicker but omitted their public subpaths; both now have runtime and declaration exports. This repairs package access without claiming migration of their older behavior. Angular/React Pagination and CheckboxGroup, remaining date/collection adapters, and the other documented gaps remain open.

### Menu/Listbox follow-up

Read the local HeroUI Menu/Listbox implementations and tests, plus the action, controlled selection, disabled-keys, and section examples. Added shared keyed selection and DOM keyboard behavior, then connected both Web Components and Remix to it.

Delivered:
- Action-only, single, and multiple selection; controlled Remix values; current/default/disabled keys; explicit child selection updates; and empty-selection constraints.
- One tab stop, arrows/Home/End, horizontal RTL navigation, buffered typeahead, shrinking range selection, and select-all that preserves disabled values.
- Accessible named sections and menu radio/checkbox roles. Disabled menu items remain focusable without activation; disabled listbox options are skipped.
- Menu close requests, item/group action callbacks, and single selection-change notifications. The overlay owner retains responsibility for dismissal and focus restoration.
- Persistent Web DOM and listener cleanup across reconnects, title changes, dynamic content, and empty collections populated after focus. Focus survives keyed updates and recovers after removing an item.
- Five Listbox demos, four Menu demos, API docs, and unit/browser interaction regressions. Decorative selection indicators preserve accessible item names.

Remaining collection work includes other framework adapters, Select/Autocomplete/Table migration, virtualization, loading/empty states, richer styling, and overlay integration. These additions do not establish full collection parity.

### Layout and shared helper follow-up

ScrollShadow now observes viewport and content size, defaults to vertical, respects Web Component host dimensions, and masks the correct horizontal edges in RTL. Web instances preserve their content and scroll position across reconnects, adopt appended children, and support named keyboard-focusable regions. Remix forwards caller mixins and cleans up observers. Spacer accepts numeric pixel dimensions and explicit CSS lengths in Remix and Web Components and preserves its node across reconnects.

Added core helpers for upload acceptance/size/count filtering and a toast countdown with independent pause reasons. Their unit tests cover replacement, rejection, cancellation, and deadline behavior. The helpers now back the Web and Remix components described below; the remaining framework adapters still need this behavior.

### Upload and Toast follow-up

Read the local HeroUI Toast implementation and tests for timing, close behavior, and region placement. Connected the shared timer to Web and Remix toasts, with current callbacks, duration updates, independent hover/focus/visibility pauses, cleanup, and Web reconnects. Web regions expose a typed `addToast` API and preserve children. Cancelable dismissal removes Web toasts by default and restores keyboard focus; Remix parents retain ownership of removal. Browser testing exposed header interception of toast pointer events, fixed by putting both adapters' regions in the native popover top layer.

Upload now uses a shared native-input controller for selection, MIME/extension acceptance, size/count limits, rejection reporting, removal, drag/drop, and form reset. Both adapters preserve the input and expose associated labels and validation messages. Web reconnects preserve selection, disabled fields cannot change or submit, and actual FormData retains accepted files. Remix adds a file list and current change/rejection callbacks. Added API docs and six browser workflows across the two families.

Remaining work includes other adapters, richer Toast styling, stacking/loading/promise handling and transitions, plus the earlier date, collection, and component backlog. This checkpoint does not establish full HeroUI parity.

### Calendar, DateInput, and DatePicker follow-up

Read the local HeroUI Calendar and DateInput implementations and their shared date dependency. Added locale-aware core state backed by `@internationalized/date`, Calendar and DateInput exports in Web/Remix, and DatePicker composition using both primitives. Calendar supports multiple months, month/year navigation, locale week starts, keyboard focus, bounds, unavailable dates, and calendar systems. DateInput supports editable date/time segments, localized numerals, ISO form values, controlled/default values, partial drafts, native validation, reset, and zoned dates. Calendar selection preserves a DatePicker's time and zone.

Added component API documentation, demos, core/Web/Remix regression tests, and six Chromium workflows. Browser checks caught premature leap-day clamping during incremental year entry and popup dismissal while pointer focus moved between calendar days. These are covered by the final interaction tests, along with native reset timing after the browser resets descendant inputs.

Remaining date work includes range selection, presets, controlled popup visibility, additional customization, and migration of other framework adapters. The remaining date adapters and the broader collection/component backlog remain open.

### Autocomplete and MultiAutocomplete follow-up

Read the local HeroUI Autocomplete implementation and checked current HeroUI documentation to correct the earlier standalone MultiAutocomplete inventory claim. Added a shared collection-backed autocomplete state and browser controller, refactored Web/Remix Autocomplete, and added a multiple-selection entry point with removable tags. The new behavior covers named sections, disabled keys, controlled values/query/open state, custom filtering/content, async result updates, selected-label retention, loading/empty announcements, fixed-height virtualization, and native form validation/reset.

Autocomplete now submits selected keys rather than display labels. Input nodes and queries survive attribute updates and reconnects, keyboard navigation skips disabled options, IME Enter does not select, and chip removal preserves focus. Added exports, API docs, playground demos, and core/Web/Remix/browser regressions. Other adapters still need these behaviors. Scroll-indicator customization and richer popup placement remain pending, alongside Select/Table migration and the other documented component gaps.

### Autocomplete callback submission follow-up

Reviewed the local HeroUI selection/clear callbacks and native validation/reset tests. A new Web regression demonstrated that reading FormData inside a selection callback returned the previous keys; native validity was also stale. Shared state changes now finish before consumer callbacks, and the browser controller synchronizes input values, hidden keys, and native validity first. Synchronous owner updates retain their accepted controlled values and typed drafts; controller subscriptions are removed on disconnect.

Added core, Web, and Remix regressions for callback-time form values, required validation, custom text, controlled rejection/acceptance, synchronous result replacement, and disposal. Actual Web/Remix auto-save demos and browser workflows submit directly from selection callbacks, exercise tag removal and clearing, and verify reset without extra submissions. The earlier intermittent later-submit failure remains open; diagnostic repetitions did not reproduce it.

## Web dialog checkpoint: 2026-09-06

- Web Modal, Drawer, and AlertDialog now share a native dialog controller. Styling updates and reconnects preserve children, values, caller IDs/classes, and event listeners. Dynamic headings and bodies update accessible associations.
- Close requests are cancelable and close accepted requests automatically. Dialog form validation, action/programmatic return values, native close synchronization, current dismissal flags, and close-callback reopening have focused regressions. AlertDialog now uses the existing Remix explicit-action dismissal defaults.
- Chromium workflows cover real interior/backdrop clicks, initial and restored focus, inert page controls, native Tab behavior, required dialog forms, and content preservation. These use isolated fixtures with the shipped Web components and CSS.
- That checkpoint integrated the controller with Web. The later Remix integration is recorded below; other adapters still need lifecycle convergence. Broader adapter/parity work remains open. See [Dialog API](components/dialogs.md).

## Avatar and User checkpoint: 2026-09-06

Read local HeroUI User/Avatar/AvatarGroup implementations, composition tests, and initials utilities. Web and Remix now share image request tracking, loaded/error recovery, grapheme-safe initials, and AvatarGroup overflow. User composes the shared avatar behavior and supports rich names, descriptions, custom avatars, and optional focus. Web updates and reconnects preserve slotted nodes and listeners; Remix forwards current image callbacks and root mixins.

Avatar groups now limit actual Web custom-element children and Remix avatars, retain hidden members for expansion, expose an accessible remaining count, support dynamic members and explicit counts, and provide RTL overlap or grid layout. The browser layout check also exposed the playground's unlayered global reset overriding component margins and padding; the reset now runs in the base layer. Restored padding then exposed virtualized Autocomplete scrolling past its content viewport; its shared controller now accounts for actual popup height and both padding edges.

Added a User playground page, interactive AvatarGroup and recovery examples, a local image fixture, API docs, and focused core/Web/Remix/browser tests. All previously named missing E2E families now have Web workflows, but older smoke tests and other adapters remain incomplete. Avatar/User still need the other adapter integrations, group appearance inheritance, custom count rendering, and expanded slot styling before claiming full parity. See [Avatar and User API](components/avatar-user.md).

## Remix dialog checkpoint: 2026-09-06

Read local HeroUI modal state and dismissal handling. Remix Modal, Drawer, and AlertDialog now use the shared native dialog controller with stable bindings, controlled/default-open state, current callback and appearance props, cancelable close guards, automatic accessible labels, dialog form actions, and nested focus restoration. The controller retains request details across deferred owner commits and delivers native close requests before actual-close callbacks so controlled owners can reopen safely.

Added actual Remix playground examples and their disposal on route changes, a Web/Remix AlertDialog docs page, and direct native browser workflows. The playground now declares its Remix workspace/runtime dependencies at the existing current versions. Remaining adapters still need dialog lifecycle convergence; the other component, field, collection, and styling gaps remain active.

## HeroUI behavior follow-up — 2026-11-13

Three parallel agents compared Accordion, Tabs, and Pagination against the local
HeroUI checkout at `4308b031c` (2026-06-19), reading implementations, stories, and
tests. The coordinator also checked the current official
[Accordion](https://heroui.com/en/docs/react/components/accordion),
[Tabs](https://heroui.com/en/docs/react/components/tabs), and
[Pagination](https://heroui.com/en/docs/react/components/pagination) documentation.
Current HeroUI uses a newer compound API; this pass adapts useful behavior to
Umstack's native Web/Remix structure rather than duplicating that API.

| Family | Delivered in Web and Remix | Remaining boundary |
| --- | --- | --- |
| Accordion | Controlled/default expanded keys, stable item identity, disabled keys, optional nonempty selection, nested ownership, preserved native details/content | Other adapter behavior, custom indicators/start content and broader styling parity |
| Tabs | Optional manual keyboard activation, RTL arrows, dynamic disabled/removed focus recovery, scoped tab/panel IDs, controlled request handling and preserved inactive content | Other adapter parity, overflow controls, richer placement and rendering options |
| Pagination | Shared core descriptors, configurable ellipsis jumps, localized labels, colors/radii, compact focus recovery and stable controls; Remix custom item/summary rendering | React/Angular family, Web custom content, variants and cursor animation |

Updated playground examples show controlled Accordion acceptance/rejection,
initial/disabled keys, manual and RTL Tabs, and styled/localized Pagination.
See [navigation contracts](components/navigation.md),
[Pagination contracts](components/pagination.md), and the
[decision record](decisions/2026-11-13-heroui-navigation-parity.md).

This is a bounded behavior improvement, not full HeroUI parity. Browser/E2E
verification was not requested; runtime evidence is limited to jsdom and the
checks recorded in the decision record. The broader collection, date, input,
layout, and cross-adapter backlog remains open.

## Shared application adapters — 2026-11-13

EmptyState, Stat, CopyButton, SearchInput, Stepper/StepperItem, and NavLink now have native React, Vue, Svelte, Solid, and Angular implementations, public subpaths/types, and lazy playground examples in addition to Web/Remix. Shared SearchInput/Stepper behavior replaces duplicate Remix logic. All five additions use the same runtime contract suite; Angular tests consume compiled package exports. See [application component APIs](components/application-components.md).

This completes the six shared application families, not the older Calendar/DateInput/MultiAutocomplete/Pagination/CheckboxGroup backlog above. Rich content APIs follow each framework, and actual browser layout/clipboard behavior remains outside this checkpoint.

## Accessibility baseline

See [component accessibility](components/accessibility.md) for shared keyboard
focus/forced-colors styling, control-level naming and descriptions, tooltip
bindings, adapter coverage, and browser/assistive-technology verification limits.
These additions do not establish full HeroUI behavioral or WCAG parity.

## Switch adapter behavior — 2026-11-13

Angular, React, Solid, Vue, and Svelte now use a focusable native read-only
switch without hidden form mirrors. Disabled switches do not submit values;
Solid supports the initial `defaultChecked`, and Angular emits a single
model-generated `checkedChange`. Framework reset ownership and helper-text
associations are documented in [Switch](components/switch.md). Remix synchronizes
accepted form state before value-request callbacks; Web remains the native
reference. The playground includes an editable/read-only/disabled submit/reset
example. Focused mounted tests cover these contracts across all seven adapters.
This bounded change does not close the remaining Switch styling, compound
content, or broader collection/date adapter gaps. See the
[release review and decision](decisions/2026-11-13-adapter-switch-parity.md) for
upstream sources and verification limits.


## Remix runtime baseline

The Remix adapter targets `@remix-run/component` 1.2.0. Link/NavLink prefetch and frame navigation, Form submission attributes, and current `handle.props` authoring are documented in [Remix integration](components/remix.md). These options are specific to Remix and do not imply routing parity in the other adapters.

## Shared application adapters — 2026-11-13

EmptyState, Stat, CopyButton, SearchInput, Stepper/StepperItem, and NavLink now have native React, Vue, Svelte, Solid, and Angular implementations, public subpaths/types, and lazy playground examples in addition to Web/Remix. Shared SearchInput/Stepper behavior replaces duplicate Remix logic. All five additions use the same runtime contract suite; Angular tests consume compiled package exports. See [application component APIs](components/application-components.md).

This completes the six shared application families, not the older Calendar/DateInput/MultiAutocomplete/Pagination/CheckboxGroup backlog above. Rich content APIs follow each framework, and actual browser layout/clipboard behavior remains outside this checkpoint.
