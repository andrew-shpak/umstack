# Core Controllers, State Machines & Accessibility

> **Back to atlas:** [README.md](README.md) · **Package:** `@umstack/core`
> (`packages/core/src/`) · **Verified at HEAD:** `d2494ac` (`2026-12-22`)

## Architectural Boundary

`@umstack/core` owns all framework-independent types (`packages/core/src/types.ts`), state
models, DOM controllers, accessibility helpers, media-query subscriptions, and shared
test-support contracts (`packages/core/test-support/`). Its sole runtime dependency is
`@internationalized/date@3.12.4` (`packages/core/package.json:110-112`). Core contains **zero**
custom elements (legacy elements were removed in commit `6a4cfe6`;
[2026-12-02-remove-legacy-dead-code.md](../decisions/2026-12-02-remove-legacy-dead-code.md)) and
zero framework imports.

## Shared State & Controller Inventory

| Controller / Helper | Code Anchor | Primary Responsibility & Lifecycle Contract |
| --- | --- | --- |
| `DialogController` | `packages/core/src/dialog.ts:46-185` | Shared native `<dialog>` lifecycle across **all 7 adapters**: `showModal()`, dynamic Tab-stop trapping (with native radio-group collapse; `dialog.ts:22-43`), backdrop drag-guard (`pointerdown` + `click` outside rect; `dialog.ts:76-86`), `method="dialog"` form interception (`dialog.ts:87-95`), `[data-dialog-close]` actions, automatic heading/body ARIA association via `MutationObserver` (`dialog.ts:106-107,166-184`), and focus restoration (`dialog.ts:157-161`). |
| `CollectionState`, `CollectionTypeahead`, `CollectionController` | `packages/core/src/collection.ts:25-315` | Keyed selection (`none`/`single`/`multiple`), O(1) key-to-position map for range selection (`collection.ts:30,94-107`), `disallowEmptySelection`, 500ms accent-insensitive buffered typeahead (`collection.ts:120-138`), roving tabindex, and menu/listbox disabled semantics (disabled menu items focusable without activation; disabled listbox options skipped). |
| `AutocompleteState`, `AutocompleteController` | `packages/core/src/autocomplete.ts:56-278`, `packages/core/src/autocomplete-controller.ts:12-190` | Keyed single/multi selection over `CollectionState`, independent input query vs selected label, locale/diacritic filtering, section grouping, fixed-height virtualization (`>50` items default; `autocomplete.ts:102`), hidden selected-key form fields, and synchronous DOM sync before consumer callbacks (`autocomplete.ts:85-92`). |
| `CheckboxGroupState` | `packages/core/src/checkbox-group.ts:46-98` | Deduplicated controlled/uncontrolled selection, immutable `initial` reset default (`checkbox-group.ts:54-58,79`), native vs `aria` validation (`checkbox-group.ts:82-97`), disabled/readOnly guards. Exposes `CheckboxGroupBinding` for Vue/Svelte/Solid/Remix contexts. |
| `NativeSelectController` | `packages/core/src/native-select.ts:15-91` | Controlled/uncontrolled value ownership and microtask-deferred native form reset (respecting `event.defaultPrevented`; `native-select.ts:41-47`) over native `<select>` across all 7 adapters. |
| `DateFieldState`, `CalendarState`, `date.ts`, `date-picker-grid.ts` | `packages/core/src/date-field.ts:40-274`, `packages/core/src/calendar.ts:35-180`, `packages/core/src/date.ts:20-56`, `packages/core/src/date-picker-grid.ts:15-94` | `@internationalized/date`-backed segmented date/time editing (`year`/`month`/`day`/`hour`/`minute`/`second`/`dayPeriod`), localized numerals, multi-month calendar grid, min/max/unavailable bounds, plus lightweight grid helpers for simpler adapter DatePickers. |
| `SearchInputController` | `packages/core/src/search-input.ts:44-177` | Controlled/uncontrolled search draft, IME composition deferral (`compositionstart`/`compositionend`; `search-input.ts:68-83`), debounced `onSearch`, immediate Enter flush, microtask form reset, and pending-work cancellation on disable/readOnly/external value change/disposal. |
| `CopyController` | `packages/core/src/copy-button.ts:13-95` | 4-state clipboard controller (`idle` → `pending` → `copied`/`error` → `idle`), stale-attempt invalidation when `text` or `disabled` changes mid-flight (`copy-button.ts:29-40,70-73`), configurable reset timer (`2000ms`), and disposal. |
| `ToastTimer`, `bindToastTimer` | `packages/core/src/toast-timer.ts:2-54` | Remaining-time countdown paused by an independent `Set<string>` of reasons (`pointer`, `focus`, `hidden`, `disconnected`), toggling `data-paused` and cleaning up via `AbortController`. |
| `UploadController`, `selectUploadFiles`, `formatFileSize` | `packages/core/src/upload.ts:9-147` | MIME/extension/size/count validation (`maxSize=0` and `maxFiles=0` reject all files; `upload.ts:11-12`), nested `dragDepth` counter (`upload.ts:64,92-109`), `DataTransfer` input sync (`upload.ts:45-50`), unit-promotion formatting (`1048575 B` → `1 MB`; `upload.ts:33`). |
| `AvatarImageController`, `AvatarGroupController` | `packages/core/src/avatar.ts:3-96` | `Intl.Segmenter` grapheme-safe initials (`avatar.ts:2-6`), cached-image load/error tracking (`empty` → `loading` → `loaded`/`error`), non-destructive `data-avatar-overflow` hiding via `MutationObserver`. |
| `bindStepper`, `pagination*`, `stepNumberValue`, `progressPercent`, `triggerRipple`, `clickOnActivationKey` | `packages/core/src/stepper.ts:14-202`, `packages/core/src/pagination.ts:35-104`, `packages/core/src/number-input.ts:8-30`, `packages/core/src/progress.ts:2-6`, `packages/core/src/ripple.ts:7-50`, `packages/core/src/activation.ts` | Roving-focus Arrow/Home/End stepper navigation; bounded pagination window descriptors; decimal-preserving numeric stepping from 0 (`1.25 + 1 = 2.25`); 0–100 native `<progress>` & slider clamping; reduced-motion-safe ripple with `animationend` + `animationcancel` + deadline cleanup (`ripple.ts:34-38`); Enter/Space activation of focused `menuitem` and `option` elements in the React, Solid, Vue and Angular adapters. |
| Hook primitives | `packages/core/src/debounce.ts:2-31`, `packages/core/src/hotkey.ts:62-76`, `packages/core/src/interact-outside.ts:7-28`, `packages/core/src/element-size.ts:7-26`, `packages/core/src/announcer.ts:6-47` | `Debouncer` commits the last value after a pause. `bindHotkey` maps `mod` to Cmd or Ctrl, matches the physical key when the layout gives a non-Latin letter, and ignores repeats, IME input and plain keys typed in a field. `observeInteractOutside` reports only a press that starts and ends outside, so a scroll does not count. `observeElementSize` reports the border box. `Announcer` moves its live region into the open modal dialog, because everything outside one is inert. Every one returns or exposes its cleanup and is safe on the server. |
| Layout helpers | `packages/core/src/layout-components.ts:80-93` | `stackStyle`, `gridStyle` and `aspectRatioStyle` turn the shared layout options into inline custom properties. |

## State-Machine Transition Summary

| Machine | States | Critical Guard / Transition Rule |
| --- | --- | --- |
| `DialogController` (`dialog.ts:46-165`) | `closed` → `open` ↔ `close-requested` / `awaiting-native-close` → `closed` | Direct native `dialog.close()` clears `dialog.open` synchronously while `wasOpen=true` blocks premature reopen (`dialog.ts:120-122`) until the queued native `close` event delivers its original `returnValue`. |
| `CopyController` (`copy-button.ts:13-95`) | `idle` → `pending` → `copied` \| `error` → `idle` (or `disposed`) | Any `text` or `disabled` change inside `sync()` invalidates the active attempt token so stale clipboard promises cannot overwrite newer state (`copy-button.ts:32-38,72`). |
| `ToastTimer` (`toast-timer.ts:2-54`) | `stopped` → `running` ↔ `paused` → `expired` | Resumes countdown only when the `reasons` set becomes empty (`pointer`, `focus`, `hidden`, `disconnected` tracked independently). |
| `SearchInputController` (`search-input.ts:44-177`) | `idle` ↔ `debouncing` ↔ `composing` → `disposed` | `compositionstart` cancels pending debounce; `Enter` while not composing flushes immediately; `disabled`/`readOnly`/external `value` change/reset cancels pending search. |
| `UploadController` (`upload.ts:60-147`) | `idle` ↔ `dragging`, `idle` → `invalid` | Tracks nested `dragDepth` across child elements; rejected single-file replacement retains current file (`upload.ts:24`). |
| `AvatarImageController` (`avatar.ts:8-54`) | `empty` → `loading` → `loaded` \| `error` | Checks `image.complete` synchronously for cached hits (`avatar.ts:39-41`); ignores unchanged `src` across re-renders. |

## Critical Lifecycle & Native HTML Invariants

1. **Controlled vs. Uncontrolled Ownership:** Controllers distinguish `value` (owner-controlled)
   from `defaultValue` (captured once at initialization and retained for form `reset`).
   Callbacks *request* transitions; controlled owners can reject them by keeping their prop
   unchanged (`dialog.ts:135-140`, `checkbox-group.ts:75`, `native-select.ts:79`).
2. **Synchronous DOM/Form Synchronization Before Callbacks:** `NativeSelectController`
   (`native-select.ts:81-84`), `AutocompleteState` (`autocomplete.ts:85-92`), `UploadController`
   (`upload.ts:119-122`), and `CheckboxGroup` adapters flush native `.value`/`.checked`/`.files`
   and validity *before* invoking consumer callbacks, because callbacks may immediately submit
   the form.
3. **Microtask Form Reset Ordering:** `NativeSelectController` (`native-select.ts:41-47`),
   `UploadController` (`upload.ts:86-90`), and `SearchInputController`
   (`search-input.ts:114-120`) defer native `reset` handling via `queueMicrotask` so downstream
   listeners can call `preventDefault()`; accepted resets restore `initial` defaults without
   emitting user-change callbacks.
4. **Native HTML Default vs. ARIA Composites ([native-html.md](../components/native-html.md)):**
   - **Native controls:** `Button`/`Link` (`button`/`a`),
     `Input`/`Textarea`/`SearchInput`/`NumberInput`/`InputOTP` (`input`/`textarea`),
     `Checkbox`/`Radio`/`Switch` (native checkable inputs + `fieldset`/`legend`), `Slider`
     (`input type="range"`), `Select` (visible `<select>`/`<option>`),
     `Progress`/`ProgressCircle` (native `<progress>` scaled 0–100 via `progressPercent`),
     `Accordion` (`<details>`/`<summary>`), `Modal`/`Drawer`/`AlertDialog` (`<dialog>`),
     `DropdownItem` (`button type="button"`), `MenuDivider`/`Divider` (`<hr>`), `Table`
     (`<table>`).
   - **ARIA composites (explicit exceptions):** `Menu` (supports interactive descendants),
     `Listbox` (multi/range selection), `Tabs` (tab/panel relation),
     `Autocomplete`/`MultiAutocomplete` (filtering + async + chips).
5. **Deterministic Teardown:** Every DOM controller accepts an `AbortSignal`
   (`DialogController`, `AvatarImageController`, `AvatarGroupController`), returns a cleanup
   callback (`bindToastTimer`, `NativeSelectController`, `describeTooltipTrigger`,
   `createMediaQuery.subscribe`, `attachRipple`), or exposes `dispose()`/`disconnect()`
   (`CopyController`, `SearchInputController`, `UploadController`).

## Accessibility, Media Queries & Shared Contract Suites

- **`packages/core/src/a11y.ts:9-59`:**
  - `mergeAriaIds(...values)` deduplicates space-separated ID refs without losing built-in
    helper/error IDs.
  - `syncAriaAttributes(host, control)` uses a `WeakMap` to preserve each native control's
    original `aria-describedby` while dynamically forwarding and removing host `aria-label`,
    `aria-labelledby`, and `aria-describedby`.
  - `describeTooltipTrigger(root, id)` observes focusable descendants (`button`, `a[href]`,
    `input:not([type="hidden"])`, `select`, `textarea`, `[tabindex]`,
    `[contenteditable="true"]`) via `MutationObserver`, attaching and stripping the tooltip ID
    cleanly on disable/unmount.
- **`packages/core/src/media-query.ts:1-26`:** `createMediaQuery(query, fallback = false)` is
  SSR-safe (`typeof window !== 'undefined'`), emits the current match immediately inside
  `subscribe()`, and returns an unsubscribe cleanup. `reducedMotionQuery` defaults to
  `fallback = true` in every adapter's `useReducedMotion()`/`injectReducedMotion()` so optional
  JS animations never flash before browser preferences resolve ([docs/hooks.md](../hooks.md)).
- **Reusable cross-adapter contract test suites (`packages/core/test-support/`):**
`accordion-disabled.ts`, `application-components-contract.ts`, `checkbox-group-contract.ts`,
`date-collection-contract.ts`, `hooks-contract.ts`, `layout-components-contract.ts`,
`media-query-contract.ts`, `pagination-contract.ts`, and `snippet-contract.ts` — shared across
adapter Vitest suites so parity fixes stay locked in across frameworks.

## Key Decision Records

- [2026-11-13-native-html.md](../decisions/2026-11-13-native-html.md) ·
  [2026-11-13-component-accessibility.md](../decisions/2026-11-13-component-accessibility.md) ·
  [2026-11-13-core-lookup-efficiency.md](../decisions/2026-11-13-core-lookup-efficiency.md) ·
  [2026-11-21-cross-adapter-dialogs.md](../decisions/2026-11-21-cross-adapter-dialogs.md) ·
  [2026-11-22-media-query-hooks.md](../decisions/2026-11-22-media-query-hooks.md) ·
  [2026-12-02-adapter-parity-fixes.md](../decisions/2026-12-02-adapter-parity-fixes.md) ·
  [2026-12-22-component-and-hook-expansion.md](../decisions/2026-12-22-component-and-hook-expansion.md)
