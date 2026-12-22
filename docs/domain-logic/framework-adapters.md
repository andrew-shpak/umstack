# Multi-Framework Adapter Matrix

> **Back to atlas:** [README.md](README.md) · **Packages:**
> `@umstack/{web,remix,react,vue,svelte,solid,angular}` · **Verified at HEAD:** `d2494ac`
> (`2026-12-22`)

## Framework Support, Export Coverage & Rendering Model

All 7 UI packages depend on `@umstack/core: workspace:*` and declare exact same-major caret peer
ranges verified by `pnpm peers check` ([docs/framework-support.md](../framework-support.md)):

| Package | Runtime Peer Range | Component Exports (`src/index.ts`) | Manifest Subpaths (`exports`) | Rendering Model | Remaining `um-*` Wrappers | Dialog Binding Anchor | Media Query API |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `@umstack/web` | None (browser APIs) | **112** | 67 (136 targets) | Light-DOM `HTMLElement` (`um-*`) | N/A (defines all 112 `um-*`) | `packages/web/src/elements/dialog.ts:6-90` (`UmDialogBase`) | Use `@umstack/core` `createMediaQuery` |
| `@umstack/remix` | `@remix-run/component ^1.4.0` | **100** | 59 (121 targets) | 100% native HTML (`Handle<Props>`) | **0** | `packages/remix/src/dialog.ts:26-65` (`createDialogBinding`) | `useMediaQuery(handle, q)`, `useReducedMotion(handle)` (`packages/remix/src/media-query.ts:7-25`) |
| `@umstack/vue` | `vue ^3.5.47` | **97** | 54 (111 targets) | 100% native HTML SFCs (`<script setup>`) | **0** | `packages/vue/src/dialog-binding.ts:9-76` | `useMediaQuery`, `useReducedMotion` (`packages/vue/src/media-query.ts:6-18`) |
| `@umstack/svelte` | `svelte ^5.61.0` | **112** | 64 (154 targets, `svelte` cond.) | 100% native HTML Svelte 5 runes | **0** | `packages/svelte/src/dialog.svelte.ts:16-35` (`attachDialog`) | `useMediaQuery`, `useReducedMotion` (`Readable<boolean>`; `packages/svelte/src/media-query.ts:7-15`) |
| `@umstack/solid` | `solid-js ^2.0.5`, `@solidjs/web ^2.0.5` | **97** | 56 (115 targets) | Native Solid 2 + 2 legacy wrappers | **2:** `button.tsx`, `input.tsx` | `packages/solid/src/dialog.tsx:24-76` (`bindDialog`) | `useMediaQuery`, `useReducedMotion` (`packages/solid/src/media-query.ts:5-13`) |
| `@umstack/react` | `react ^19.3.1`, `react-dom ^19.3.1` | **95** | 52 (107 targets) | Native React 19 + 2 legacy wrappers | **2:** `button.tsx`, `input.tsx` | `packages/react/src/dialog.ts:26-80` (`useDialog`) | `useMediaQuery`, `useReducedMotion` (`useSyncExternalStore`; `packages/react/src/media-query.ts:5-12`) |
| `@umstack/angular` | `@angular/core ^22.3.3`, `@angular/common ^22.3.3` | **112** | 65 (133 targets) | Standalone signal components + 2 legacy wrappers | **2:** `button.component.ts`, `input.component.ts` | `packages/angular/src/dialog-binding.ts:8-30` (`bindDialog`) | `injectMediaQuery`, `injectReducedMotion` (`Signal<boolean>`; `packages/angular/src/media-query.ts:6-17`) |

## Component Family & Subpath Asymmetry

The 2026-12-22 expansion ([decision](../decisions/2026-12-22-component-and-hook-expansion.md)) is part-way: Web,
Svelte and Angular have its components, and Svelte and Angular also have its hooks (`DRIFT-06`).

52 subpaths are common to all 7 adapters (including all 6 UMSystem application families:
`empty-state`, `stat`, `copy-button`, `search-input`, `stepper`, `nav-link`). The remaining 16
subpaths differ:

| Subpath | Present in `package.json` `exports` | Missing from `exports` | Notes |
| --- | --- | --- | --- |
| `./calendar`, `./date-input`, `./multi-autocomplete` | `web`, `remix`, `svelte`, `angular` | `react`, `vue`, `solid` | Not yet implemented in the other 3 adapters. |
| `./layout`, `./timeline`, `./key-value`, `./banner`, `./floating-action`, `./sidebar-nav` | `web`, `svelte`, `angular` | `remix`, `react`, `vue`, `solid` | 12 components: `Stack`, `Grid`, `Container`, `AspectRatio`, `Timeline`, `TimelineItem`, `KeyValue`, `KeyValueItem`, `Banner`, `FloatingAction`, `SidebarNav`, `SidebarNavGroup`. |
| `./hooks` | `svelte`, `angular` | `remix`, `react`, `vue`, `solid` (Web needs none) | Disclosure, copy, debounced value, hotkey, interact outside, element size, announcer. |
| `./checkbox-group`, `./pagination` | `web`, `remix`, `vue`, `svelte`, `solid`, `angular` | `react` | Not yet implemented in React. |
| `./autocomplete`, `./date-picker` | `web`, `remix`, `solid` | `react`, `vue`, `svelte`, `angular` | **Drift (`DRIFT-04`):** Exported from `src/index.ts` in all 7 adapters, but omitted from subpath `exports` in React, Vue, Svelte, and Angular. |
| `./radio-group` | `web`, `angular` | `remix`, `react`, `vue`, `svelte`, `solid` | Co-exported from `./radio` and root `src/index.ts` in the other 5. |
| `./toggle-button-group` | `web` | All 6 framework adapters | Co-exported from `./toggle-button` and root `src/index.ts` in the 6 adapters. |

## Dialog Visibility & Dismissal Matrix Across Adapters

All 7 adapters share core `DialogController`, but preserve framework-native visibility bindings
and historical AlertDialog dismissal defaults
([docs/components/dialogs.md](../components/dialogs.md)):

| Adapter | Visibility & Close Callback Contract | AlertDialog Default Dismissal |
| --- | --- | --- |
| `@umstack/web` | `open` attr/prop, `showModal()`, `close(val)`, cancelable `um-open-change`, `um-close` | Explicit action only (opt in via `dismissable` / `keyboard-dismiss`). |
| `@umstack/remix` | `open` / `defaultOpen`, `onBeforeClose`, `onOpenChange(open, details)`, `onClose(details)` | Explicit action only (`dismissable={false}`, `keyboardDismissDisabled={true}`). |
| `@umstack/react` | `open` / `defaultOpen`, `onBeforeClose`, `onOpenChange(open, details)`, Modal/Alert `onClose(details)`, Drawer `onClose()` (request) + `onAfterClose(details)` | Backdrop + Escape enabled; pass `dismissable={false}` + `keyboardDismissDisabled` to require action. |
| `@umstack/vue` | `v-model:open` (`update:open`), native `close` event (`event.target.returnValue`) | Backdrop + Escape enabled; pass `noDismiss` + `noKeyboardDismiss`. |
| `@umstack/svelte` | `bind:open`, `onOpenChange(open, details)` (Drawer also `onClose(details)`) | Backdrop enabled, Escape disabled; pass `noDismiss` to require action. |
| `@umstack/solid` | Controlled `open`, `onOpenChange(open, details)` (Drawer also `onClose()` request) | Backdrop + Escape enabled; pass `noDismiss` + `noKeyboardDismiss`. |
| `@umstack/angular` | `[(open)]` model signal (`openChange` emitted once per change); supports native `autofocus` | Backdrop enabled, Escape disabled; pass `noDismiss` to require action. |

## Per-Adapter Architecture & Gotchas

### `@umstack/web` (Light-DOM Custom Elements)
- `packages/web/src/register.ts:60-187` registers all **112** `um-*` tags;
  `packages/web/package.json:279` declares
  `sideEffects: ["./dist/register.js", "./dist/index.js"]`. Importing an individual class
  subpath does **not** globally register tags.
- Only `um-pagination` and `um-checkbox-group` guard `customElements.get(...)`
  (`register.ts:152,154`); the other 110 call `customElements.define(...)` directly, so duplicate
  bundles will throw.
- `UmDialogBase` (`packages/web/src/elements/dialog.ts:38-40`) implements
  `connectedMoveCallback()` so `Element.moveBefore()` preserves open modal state, focus, and
  opener.
- Shared JSON string-array attribute parsing lives in `packages/web/src/elements/attributes.ts`
  ([2026-11-13-web-selection-attributes.md](../decisions/2026-11-13-web-selection-attributes.md)).

### `@umstack/remix` (Remix 3 — NOT React)
- Targets `@remix-run/component@^1.4.0` (`packages/remix/package.json:259-260`). **Never import
  `react`/`react-dom` or use React hooks.**
- Component contract: `function Comp(handle: Handle<Props>) { ... return () => <... /> }`.
  Construction-time options live on `handle.props.setup` (read once); reactive props/callbacks
  must be read from `handle.props` inside the zero-arg render closure; local mutations call
  `handle.update()`; DOM access uses `ref(...)` and `mix={[on(...)]}` tied to `handle.signal`/
  ref abort signal.
- `Link`, `NavLink`, and `Form` expose Remix frame navigation props (`frameTarget`, `frameSrc`,
  `history`, `resetScroll`, `resetFocus`, `documentNavigation`, opt-in `prefetch`) mapping to
  `data-rmx-*` attributes ([docs/components/remix.md](../components/remix.md)).

### `@umstack/react` (React 19)
- Overrides `tsconfig.base.json` JSX to React (`packages/react/tsconfig.json`).
- **React 19 ref cleanup (`packages/react/src/merge-refs.ts:11-27`):** `mergeRefs` returns a
  cleanup function that clears the internal ref and runs any consumer callback ref's returned
  cleanup (or calls `ref(null)`), fixing dropped cleanups across 12 components
  ([2026-11-20-react-ref-cleanup.md](../decisions/2026-11-20-react-ref-cleanup.md)).
- `Button`/`ButtonGroup` (`packages/react/src/button.tsx:61,112`) and `Input`
  (`packages/react/src/input.tsx:111`) still render
  `<um-button>`/`<um-button-group>`/`<um-input>` and pass `prop || undefined` for boolean
  attributes; `@umstack/react` does not register those tags at runtime.
- `useMediaQuery` uses `useSyncExternalStore` and reacts to dynamic `query` changes
  (`packages/react/src/media-query.ts:5-9`) — the only adapter whose `query` argument is
  reactive after mount.

### `@umstack/vue` (Vue 3.5+) & `@umstack/svelte` (Svelte 5)
- **Vue:** Flat `packages/vue/src/*.vue` SFCs with explicit imports from `vue`, re-exported via
  lowercase `src/*.ts` barrels and typechecked with `vue-tsc`. (Ignore the 7 unused legacy SFCs
  under `packages/vue/src/components/`.) Accessibility props declare `ariaLabel`,
  `ariaLabelledby`, `ariaDescribedby` (kebab-case usable in templates). Bindings follow
  component conventions: `Input` uses `defineModel()`, `Modal` uses `defineModel('open')`,
  `Checkbox`/`Switch` use `modelValue` + `update:modelValue`.
- **Svelte:** Flat `packages/svelte/src/*.svelte` (watch casing: `src/date-picker.svelte` vs
  PascalCase others) compiled by `svelte-package -i src -o dist`
  (`packages/svelte/package.json:295`) and checked with
  `svelte-check --tsgo --fail-on-warnings`. Uses `$props()`, `$state`, `$derived`, `$effect`,
  `$bindable` (`Input.value`, `Checkbox.checked`, `Modal.open`), `untrack` for initial defaults,
  and `svelte/attachments` (`attachDialog` in `packages/svelte/src/dialog.svelte.ts:16-35`).

### `@umstack/solid` (Solid 2)
- Migrated to `solid-js@^2.0.5` + `@solidjs/web@^2.0.5` (`jsxImportSource: "@solidjs/web"`;
  [2026-11-21-solid2-nextui-visuals.md](../decisions/2026-11-21-solid2-nextui-visuals.md)).
- Uses `omit(props, ...)` instead of Solid 1's `splitProps`, split effects / `onSettled` for DOM
  synchronization, `untrack(...)` when reading reactive props inside controller constructors
  (`CopyButton` in
  [2026-12-13-dependency-refresh.md](../decisions/2026-12-13-dependency-refresh.md)), and
  `callHandler` (`packages/solid/src/events.ts:4-7`) to support Solid's `[handler, data]` event
  tuples.
- `Button` (`packages/solid/src/button.tsx:98`) and `Input` (`packages/solid/src/input.tsx:114`)
  still wrap `um-*` tags without registering them.

### `@umstack/angular` (Angular 22)
- All 112 components are standalone signal components (`input`, `model`, `output`, `viewChild`,
  `alias: 'aria-*'`) compiled with `ngc` in **partial mode** + `strictTemplates: true`
  (`packages/angular/tsconfig.build.json:8-11`), then bundled by Vite reading entries directly
  from `package.json` `exports` (`packages/angular/vite.config.ts:5-8`), with declarations
  copied from `.angular-build/`
  ([2026-11-27-angular-package-metadata.md](../decisions/2026-11-27-angular-package-metadata.md)).
- Only `UmButton`/`UmButtonGroup` (`selectors: um-btn`, `um-btn-group`;
  `packages/angular/src/button.component.ts:6-8`) and `UmInput` (`selector: um-inp`;
  `packages/angular/src/input.component.ts:16-18`) use `CUSTOM_ELEMENTS_SCHEMA` to wrap `um-*`
  elements. Presence booleans bind `flag() ? '' : null`; `UmInput` preserves
  `[attr.clearable]="noClear() ? 'false' : null"`
  (`packages/angular/src/input.component.ts:37-40`). `UmUser`
  (`packages/angular/src/user.component.ts:14,21`) renders the native Angular `UmAvatar`, not a
  Web Component.
- Angular tests (`packages/angular/package.json:278`) exercise the built `dist/` package —
  always rebuild `@umstack/angular` before running its tests.

## Key Decision Records

- [2026-11-13-framework-support.md](../decisions/2026-11-13-framework-support.md) ·
  [2026-11-13-remix-1.2.md](../decisions/2026-11-13-remix-1.2.md) ·
  [2026-11-13-shared-application-adapters.md](../decisions/2026-11-13-shared-application-adapters.md)
  · [2026-11-13-adapter-switch-parity.md](../decisions/2026-11-13-adapter-switch-parity.md) ·
  [2026-11-20-react-ref-cleanup.md](../decisions/2026-11-20-react-ref-cleanup.md) ·
  [2026-11-21-solid2-nextui-visuals.md](../decisions/2026-11-21-solid2-nextui-visuals.md) ·
  [2026-11-27-angular-package-metadata.md](../decisions/2026-11-27-angular-package-metadata.md)
