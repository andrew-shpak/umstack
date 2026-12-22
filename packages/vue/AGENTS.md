# Vue package guidance

Applies to `packages/vue/`. Follow the repository [AGENTS.md](../../AGENTS.md) and use Vue conventions here.

## Source and public API

- This adapter renders native HTML with Vue single-file components and shared `@umstack/core` styles and helpers.
- Public implementations are flat `src/*.vue` files. Lowercase `src/*.ts` barrels export them; `src/index.ts` collects the public API.
- Follow the imports from those barrels before editing. For example, `src/button.ts` exports `src/Button.vue`; the similarly named files under `src/components/` are not its public implementation.
- For a new component or subpath, update its barrel, `src/index.ts`, `package.json` exports, and `vite.config.ts` entry map together. Export public prop types where applicable.
- Parity, layout, application, and composable modules:
  - `src/calendar.ts` (`Calendar.vue`), `src/date-input.ts` (`DateInput.vue`), and `src/multi-autocomplete.ts` (`MultiAutocomplete.vue`) wrap `CalendarState`, `DateFieldState`, and `AutocompleteState` + `AutocompleteController` with a non-reactive class instance + version ref, syncing native form inputs before emitting updates. Shared prop types live in `src/date-collection-types.ts`.
  - `src/layout.ts` (`Stack.vue`, `Grid.vue`, `Container.vue`, `AspectRatio.vue`), `src/timeline.ts` (`Timeline.vue`, `TimelineItem.vue`), `src/key-value.ts` (`KeyValue.vue`, `KeyValueItem.vue`), `src/banner.ts` (`Banner.vue`), `src/floating-action.ts` (`FloatingAction.vue`), and `src/sidebar-nav.ts` (`SidebarNav.vue`, `SidebarNavGroup.vue`) use shared core CSS and `src/layout-types.ts`.
  - `src/hooks.ts` (exported from root and `./hooks`) provides `useMediaQuery`, `useReducedMotion`, `useDisclosure`, `useCopy`, `useDebouncedValue`, `useHotkey`, `useInteractOutside`, `useElementSize`, and `useAnnouncer`. `src/media-query.ts` re-exports the media-query hooks.
- Keep framework-neutral behavior and shared types in `@umstack/core`. Import component CSS from `@umstack/core/css/<name>` rather than copying styles into SFCs.

## Component conventions

- Use `<script setup lang="ts">`, typed `defineProps`/`defineEmits`, and Vue `ref`, `computed`, and lifecycle APIs. Do not apply Remix's `Handle`/render-closure pattern here.
- Preserve each component's public binding contract: `Input.vue` uses `defineModel`, `Modal.vue` uses `defineModel('open')`, and `Checkbox.vue` accepts `modelValue` with `update:modelValue`.
- Preserve named slots and native attribute/event forwarding. Components such as `Pagination.vue` deliberately disable inherited attributes and forward them to the intended root.
- Match the shared native markup, CSS classes, and `data-*` variant/state attributes. Keep real buttons, inputs, fieldsets, links, and dialogs rather than substituting custom elements.
- Attach DOM effects only after elements exist; remove manually registered listeners and observers on unmount. Preserve native dialog `close`/`cancel` behavior and dismissal controls.

## Behavior that needs regression coverage

- **Checkboxes:** preserve `defaultChecked` as the initial form-reset value, controlled-value rejection/restoration, the DOM `indeterminate` property, and read-only activation guards.
- **Checkbox groups:** `CheckboxGroupState` comes from core and is shared through `checkbox-group-context.ts`. Preserve `update:value`/`valueChange`, repeated form values, reset cancellation, and native versus ARIA validation.
- **Pagination:** use core page/control/key helpers. Preserve `update:page`/`pageChange`, controlled and uncontrolled selection, RTL keyboard movement, current-page ARIA, consumer-cancelled key events, and focus after prop changes.
- Check [checkbox-group](../../docs/components/checkbox-group.md) and [pagination](../../docs/components/pagination.md) contracts before altering these behaviors.

## Verification

Run from the repository root:

```sh
pnpm --filter @umstack/core build
pnpm --filter @umstack/vue typecheck
pnpm --filter @umstack/vue test
pnpm --filter @umstack/vue build
```

- Use the package scripts: Vue currently checks SFCs with `vue-tsc`; its build uses Vite and declaration generation. Do not replace the SFC-aware check with a plain TypeScript invocation.
- Focus a regression run with `pnpm --filter @umstack/vue test -- tests/checkbox.test.ts` (or the relevant existing test file).
- Vitest uses jsdom, the Vue plugin, and aliases core imports to source. Existing tests live in `tests/`, mount with `createApp`, flush with `nextTick`, and unmount after each test.
- Reuse the core contracts in `packages/core/test-support/` for matching pagination and checkbox-group behavior.
- Update relevant component docs and playground examples for public changes; do not edit `dist/` outputs. Repository-wide build/export validation remains `pnpm build`.
