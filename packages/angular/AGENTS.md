# Agent instructions for `@umstack/angular`

Applies to this package and all its components. Follow the [root guidance](../../AGENTS.md) for workspace rules.

## Source map and boundaries

- Standalone Angular components live in `src/<name>.component.ts`; related compound components can share a file. `src/index.ts` exports their public classes.
- This package mixes native HTML implementations (`checkbox.component.ts`, `form.component.ts`, `accordion.component.ts`, `modal.component.ts`) with custom-element wrappers (`button.component.ts`, `input.component.ts`). Inspect the actual template rather than assuming every component has migrated.
- Shared types and component styles come from `@umstack/core`; each component imports its `@umstack/core/css/<name>` stylesheet.
- Native templates must preserve the shared class names, `data-*` attributes, and semantic HTML. Keep common behavior in core when it can serve multiple adapters.
- Wrappers use `CUSTOM_ELEMENTS_SCHEMA`, distinct Angular selectors such as `um-btn`, and inner `um-*` elements. Rendering those tags does not itself register the Web Component runtime; check the consumer's registration separately.

## Component authoring

- Use Angular standalone components and signal APIs (`input`, `model`, `output`, `viewChild`) consistent with the component being changed. Do not copy Remix handles or another framework's state model.
- Keep selectors and projected content stable, including named `ng-content` selections. Native migrated components commonly use `ChangeDetectionStrategy.OnPush` and a `display: contents` host.
- Preserve the distinction between input signals, writable model signals, and emitted events. Inspect existing public binding names and model-generated outputs before adding another output with the same name.
- In wrapper templates, presence attributes use `condition ? '' : null`; a present string `"false"` still represents a present boolean attribute. Preserve explicit string-valued exceptions such as Input's `clearable` contract.
- Bridge each custom event using its actual `CustomEvent.detail` shape (for example `detail.value` or `detail.open`). Keep model updates and public output payloads consistent.
- Access rendered elements through Angular view queries and rendering lifecycle APIs. Any listeners or observers added for a component need teardown when it is destroyed.
- For native controls, retain form names/values, validation, reset semantics, labels, ARIA state, keyboard interactions, and disabled/read-only behavior. TypeScript checking alone does not prove these runtime contracts.

## Changing or adding a component

1. Read the component's template, public signals, and corresponding core/Web behavior before editing.
2. Export public classes from `src/index.ts`.
3. Add the `package.json` subpath export. Vite derives its entries from the manifest. Runtime outputs use names such as `dist/button.js`; declarations use names such as `dist/button.component.d.ts`.
4. Preserve the build's external Angular/core dependencies and ES module output.
5. Update relevant [component documentation](../../docs/components/) and consumer examples when changing public behavior. Do not claim full parity with another adapter merely because the props or selectors match.

## Verification

Run from the repository root:

```sh
pnpm --filter @umstack/core build
pnpm --filter @umstack/angular typecheck
pnpm --filter @umstack/angular build
```

- `typecheck` uses `tsgo`. `build` runs strict Angular template checking and partial compilation on all `src` files before Vite bundles the result. Declarations come from the same Angular compilation.
- `test` checks standalone, factory, signal, and output metadata on the built package and mounts selected compiled components under jsdom. Build Angular before running its tests.
- Run `pnpm build` after public export changes to validate emitted runtime/declaration paths across the workspace.
- Document the actual runtime verification performed when changing Angular behavior; distinguish it from type/build checks. See [verification guidance](../../docs/verification.md) and the [parity backlog](../../docs/heroui-parity.md).

## Shared application components

The EmptyState, Stat, CopyButton, SearchInput, Stepper/StepperItem, and NavLink additions are native standalone components. `tests/application-components.test.ts` mounts the emitted package under jsdom using the shared core contract.

## Parity, layout, and interaction hooks

- Parity native standalone components: `calendar.component.ts` (`UmCalendar`), `date-input.component.ts` (`UmDateInput`), `multi-autocomplete.component.ts` (`UmMultiAutocomplete`), `pagination.component.ts` (`UmPagination`), and `checkbox-group.component.ts` (`UmCheckboxGroup`, integrated with `UmCheckbox` via `CHECKBOX_GROUP_BINDING`). Controlled components expose `input()` + `output()` pairs (`value`/`valueChange`, `value`/`selectionChange`, `page`/`pageChange`) so owners can reject changes cleanly while still supporting two-way binding (`[(value)]`, `[(page)]`).
- Layout and application components: `layout.component.ts` (`UmStack`, `UmGrid`, `UmContainer`, `UmAspectRatio`), `timeline.component.ts` (`UmTimeline` on `ol[um-timeline]`, `UmTimelineItem` on `li[um-timeline-item]`), `key-value.component.ts` (`UmKeyValue` on `dl[um-key-value]`, `UmKeyValueItem` on `div[um-key-value-item]`), `banner.component.ts` (`UmBanner`, named `[actions]` projection), `floating-action.component.ts` (`UmFloatingAction`, named `[icon]` projection), and `sidebar-nav.component.ts` (`UmSidebarNav`, `UmSidebarNavGroup`). Attribute selectors preserve native list/definition-list ownership and `:last-child` selectors without extra wrapper nodes.
- Shared interaction hooks live in `src/hooks.ts` (exported from root and `./hooks`, including `injectMediaQuery` and `injectReducedMotion` from `media-query.ts`): `injectDisclosure`, `injectCopy`, `injectDebouncedValue`, `injectHotkey`, `injectInteractOutside`, `injectElementSize`, `injectAnnouncer`.
- Shared contract suites in `tests/`: `hooks.test.ts`, `layout-components.test.ts`, `date-collection.test.ts`, `pagination.test.ts`, and `checkbox-group.test.ts`.

## Native dialogs

Modal, Drawer, and AlertDialog use the core `DialogController`. `dialog-binding.ts` synchronizes Angular's `open` model after rendering and releases the controller on destruction. Modal sections use their Angular host elements for styling and content projection. Angular compiles these components through the same partial-compilation path as the application components. `tests/dialog.test.ts` exercises the output, projected content, and cleanup of the emitted package. The dialog browser tests exercise native focus, backdrop clicks, and form validation.
