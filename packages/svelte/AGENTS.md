# Svelte package guidance

Applies to `packages/svelte/`. Follow the repository [AGENTS.md](../../AGENTS.md) and use Svelte conventions here.

## Source and public API

- This adapter uses Svelte 5 components rendering native HTML with shared `@umstack/core` styles and helpers.
- Implementations live in flat `src/*.svelte` files. Lowercase `src/*.ts` barrels export components, while `src/index.ts` collects the public API and shared type exports.
- Follow the actual barrel import, including filename case: `src/date-picker.ts` exports `src/date-picker.svelte`, while most component filenames are PascalCase.
- Added parity and layout/application modules: `src/calendar.ts` (`Calendar.svelte`), `src/date-input.ts` (`DateInput.svelte`), `src/multi-autocomplete.ts` (`MultiAutocomplete.svelte`), `src/layout.ts` (`Stack.svelte`, `Grid.svelte`, `Container.svelte`, `AspectRatio.svelte`), `src/timeline.ts` (`Timeline.svelte`, `TimelineItem.svelte`), `src/key-value.ts` (`KeyValue.svelte`, `KeyValueItem.svelte`), `src/banner.ts` (`Banner.svelte`), `src/floating-action.ts` (`FloatingAction.svelte`), `src/sidebar-nav.ts` (`SidebarNav.svelte`, `SidebarNavGroup.svelte`).
- Interaction and media-query hooks live in `src/hooks.svelte.ts` and `src/media-query.ts`, re-exported together from `src/hooks.ts` (`./hooks`) and `src/index.ts`: `useDisclosure`, `useCopy`, `useDebouncedValue`, `useHotkey`, `useInteractOutside`, `useElementSize`, `useAnnouncer`, `useMediaQuery`, and `useReducedMotion`.
- Keep barrels, root exports, public prop types, and `package.json` subpath exports aligned when adding components. Preserve the package's `svelte` export conditions.
- `pnpm --filter @umstack/svelte build` uses `svelte-package -i src -o dist`; the Vite configuration is not the package build command. Update its entry map if changing that separate Vite build path.
- Import shared types/helpers from core and styles from `@umstack/core/css/<name>`. Do not duplicate shared behavior or fork component CSS inside this adapter.

## Component conventions

- Use typed `$props()`, `$state`, `$derived`, and `$effect` in `.svelte` files. Do not introduce React hooks, Remix handles, or legacy event-dispatch patterns.
- Follow the existing Svelte 5 public API: callback props such as `onValueChange`/`onPageChange`, DOM event attributes such as `onclick`, and typed `Snippet` content rendered with `{@render ...}`.
- Use `$bindable` only for bindings the component promises: `Input` exposes `value`, `Checkbox` exposes `checked`, and `Modal` exposes `open`. Pagination instead takes `page` plus `onPageChange`.
- Capture initial defaults without reactive tracking where necessary, as `Checkbox.svelte` and `Pagination.svelte` do with `untrack`. Updating a default prop must not silently reset user state.
- Preserve native markup, CSS classes, and `data-*` attributes. Forward supported native attributes/events to the intended element, without overriding internal accessibility or state behavior.
- Keep DOM work in effects or `onMount`, and clean up listeners, observers, and context registrations. Preserve native dialog `close`/`cancel` handling and dismissal controls.

## Behavior that needs regression coverage

- **Checkboxes:** retain bidirectional `bind:checked`, initial form-reset defaults, read-only guards, and DOM `indeterminate` synchronization.
- **Checkbox groups:** reuse core `CheckboxGroupState` and the binding in `checkbox-group-context.ts`. Preserve controlled selection, form reset/cancellation, repeated submitted values, and native versus ARIA validation.
- **Pagination:** reuse core page/control/key helpers. Preserve controlled-value rejection, uncontrolled selection, RTL keys, consumer-cancelled events, `aria-current`, and focus restoration after updates.
- Consult [checkbox-group](../../docs/components/checkbox-group.md) and [pagination](../../docs/components/pagination.md) for the cross-adapter contracts.

## Verification

Run from the repository root:

```sh
pnpm --filter @umstack/core build
pnpm --filter @umstack/svelte typecheck
pnpm --filter @umstack/svelte test
pnpm --filter @umstack/svelte build
```

- Typechecking uses `svelte-check` (TypeScript 6 alias) with `tsconfig.test.json` and fails on warnings; use the package script rather than plain `tsc`.
- Focus a regression run with `pnpm --filter @umstack/svelte test -- tests/checkbox.test.ts` (or the relevant existing test file).
- Tests live in `tests/` with `.svelte` harnesses. Vitest uses jsdom, browser resolution, the Svelte plugin, and core source aliases. Follow existing `mount`/`unmount`, `flushSync`, and `tick` patterns.
- Reuse matching pagination and checkbox-group contracts from `packages/core/test-support/`.
- Update relevant component docs and playground examples for public changes. Do not edit generated `dist/`, `.svelte-check/`, or `.svelte-kit/` files. Repository-wide build/export validation remains `pnpm build`.
