# Close adapter component gaps and add shared interaction hooks

The owner asked for more components, accessibility fixes, useful hooks in every
framework package, and the missing demos. The work covers three gaps:

1. **Parity.** Calendar, DateInput, and MultiAutocomplete existed only in Web and
   Remix. Pagination and CheckboxGroup were missing from React and Angular.
2. **Planned families.** The playground registry listed layout and application
   components as `planned` with no implementation.
3. **Hooks.** Adapters exposed only media-query hooks.

Shared state, CSS, types, and test contracts live in core. Adapters bind them to
their own lifecycle and must not reimplement the behavior.

## Component contract

Option types are in `packages/core/src/layout-components.ts`. The expected markup
is executable: `packages/core/test-support/layout-components-contract.ts` and
`packages/core/test-support/date-collection-contract.ts`.

| Component | Root element | Stylesheet | Notes |
| --- | --- | --- | --- |
| Stack, Grid, Container, AspectRatio | `div` | `css/layout` | Class names are `layout-stack`, `layout-grid`, `layout-container`, `aspect-ratio`, because `stack`, `grid`, and `container` collide with utility CSS. |
| Timeline, TimelineItem | `ol`, `li` | `css/timeline` | The list needs a label and `role="list"`. |
| KeyValue, KeyValueItem | `dl`, `div` with `dt`/`dd` | `css/key-value` | |
| Banner | `div role="region"` | `css/banner` | Static content, not a live region. Dismissal hides it and calls `onDismiss` once. |
| FloatingAction | `button type="button"` | `css/floating-action` | `label` is required. It is visible text when extended and `aria-label` otherwise. |
| SidebarNav, SidebarNavGroup | `nav`, `details` | `css/sidebar-nav` | Compose with the existing NavLink. |
| Calendar, DateInput, MultiAutocomplete | see Remix | existing | Use `CalendarState`, `DateFieldState`, and `AutocompleteState`. |
| Pagination, CheckboxGroup | see Solid | existing | Use the existing shared contracts. |

The registry entries `tag` and `counter` are compositions of Chip and
NumberInput. They get demos, not new exports.

## Hook contract

`packages/core/test-support/hooks-contract.ts` runs one example per adapter.

| Hook | Core primitive | Result |
| --- | --- | --- |
| `useDisclosure({ defaultOpen, onOpenChange })` | none | open state with `open`, `close`, `toggle`, `setOpen` |
| `useCopy(text, { resetDelay, disabled, onCopy, onCopyError })` | `CopyController` | current `CopyState` and `copy()` |
| `useDebouncedValue(value, delay = 300)` | `Debouncer` | the last value after a pause |
| `useHotkey(hotkey, listener, options)` | `bindHotkey` | cleanup on unmount |
| `useInteractOutside(targets, listener, { disabled })` | `observeInteractOutside` | cleanup on unmount |
| `useElementSize(target)` | `observeElementSize` | `{ width, height }`, `0` before measurement |
| `useAnnouncer()` | `Announcer` | `{ announce(message, politeness) }` |

Names follow the framework: Angular uses `inject*` functions that return signals,
and Remix hooks take the handle first. Listeners always call the latest callback
without resubscribing. Every hook is safe to call during server rendering.

`bindHotkey` falls back to the physical key when the layout produces a non-Latin
letter, so `mod+k` works on a Ukrainian keyboard. `Announcer` moves its region
into the dialog that has focus, because content outside a modal dialog is inert.
`observeInteractOutside` waits for a completed press, so scrolling a touch screen
does not dismiss a panel.

Disclosure actions read their state untracked, so an effect that opens a panel
does not subscribe to it and reopen the panel when the user closes it.

## Demos

The main preview of each page stays a Web Components demo. A framework selector
below it mounts the same example with React, Vue, Svelte, Solid, or Angular
(`playground/src/framework-catalog.ts`). Nothing mounts until a framework is
chosen, so existing page-wide E2E queries still match one component.

Status outputs sit outside their form: a native reset replaces the content of an
`output` and detaches the text a framework is updating.

## Result

All seven adapters export the same 112 components, and the six framework adapters
export the same hooks. React, Vue, Svelte, and Angular also gained the missing
`./autocomplete` and `./date-picker` subpaths.

The workspace build, type checks, unit and contract tests, guide check, and peer
check pass. No browser or E2E run was requested, so layout, native popover and
dialog behavior, and screen-reader output are not verified here.
