# Agent instructions for `@umstack/solid`

Applies to this package and all its components. Follow the [root guidance](../../AGENTS.md) for workspace rules.

## Source map and boundaries

- Component implementations and exported props live in `src/<name>.tsx`; `src/index.ts` is the public barrel.
- This package contains both native Solid components (`checkbox.tsx`, `checkbox-group.tsx`, `modal.tsx`, `pagination.tsx`, `calendar.tsx`, `date-input.tsx`, `autocomplete.tsx`, `multi-autocomplete.tsx`, `layout.tsx`, `timeline.tsx`, `key-value.tsx`, `banner.tsx`, `floating-action.tsx`, `sidebar-nav.tsx`) and custom-element wrappers (`button.tsx`, `input.tsx`). Inspect the component before choosing an implementation pattern.
- `src/hooks.ts` exports shared interaction and media-query hooks (`useDisclosure`, `useCopy`, `useDebouncedValue`, `useHotkey`, `useInteractOutside`, `useElementSize`, `useAnnouncer`, `useMediaQuery`, `useReducedMotion`) from both the root barrel and the `./hooks` subpath.
- `src/dialog.tsx` connects Modal, Drawer, and AlertDialog to the core native dialog controller. Keep controller setup and cleanup inside the Solid owner lifecycle.
- Share framework-independent behavior, types, and styles through `@umstack/core`. Import the component stylesheet from `@umstack/core/css/<name>`; preserve its class names and `data-*` contract.
- Custom-element wrappers do not establish runtime registration by rendering an `um-*` tag. Check the consuming application's Web Component registration when working on their runtime behavior.
- `tests/` contains actual Solid rendering tests; `vitest.config.ts` resolves shared core imports to source and uses jsdom with the Solid compiler plugin.

## Component authoring

- Use Solid 2 reactive APIs from `solid-js` and web rendering and JSX types from `@solidjs/web`. Set `jsxImportSource` to `@solidjs/web`.
- Keep reactive props reactive. Read component props through accessors and use `omit` for DOM attribute passthrough.
- Use split effects to track inputs separately from DOM updates. Use `onSettled` for DOM setup and return cleanup from it. Create reactive primitives in the component scope.
- Follow the component's controlled/default-value contract. For example, Pagination changes its internal signal only when `page` is absent; Checkbox does the same when `checked` is absent.
- Preserve callback cancellation and update ordering. Use `src/events.ts`'s `callHandler` where a public event accepts Solid's function-or-tuple `JSX.EventHandlerUnion`.
- For element wrappers, retain the JSX intrinsic-element declarations, attribute spelling, slots, and ref forwarding. Existing presence booleans use `value || undefined`; do not serialize absent booleans as the string `"false"`.
- Solid 2 batches signal writes. Flush test writes before synchronous assertions. Synchronize browser form state before callbacks that can submit it. Process native reset after dispatch so a later listener can cancel it.
- Prefer native controls for native implementations. Preserve form submission/reset, labels, ARIA state, keyboard handling, disabled/read-only behavior, and focus after reactive updates.

## Changing or adding a component

1. Read its implementation and tests before copying a nearby component; adapters have different migration coverage.
2. Export the component and public props from `src/index.ts`.
3. For a public subpath, add its entry to `vite.config.ts` and its runtime/declaration paths to `package.json` together.
4. Reuse shared helpers instead of reproducing selection, validation, or pagination algorithms. Cross-adapter behavior contracts live in `../core/test-support/`.
5. Add focused tests for changed observable behavior. Update the relevant [component documentation](../../docs/components/) and playground example when the public behavior changes.

## Verification

Run from the repository root:

```sh
pnpm --filter @umstack/core build
pnpm --filter @umstack/solid typecheck
pnpm --filter @umstack/solid test
pnpm --filter @umstack/solid build
```

- `typecheck` checks both source and test fixtures with `tsgo`.
- A focused run is `pnpm --filter @umstack/solid test -- tests/checkbox.test.tsx` (or the affected test file).
- Run `pnpm build` for changes to exports or shared package contracts; it also checks emitted export paths.
- jsdom proves rendering, events, and lifecycle contracts, not actual layout or browser focus behavior. See [verification guidance](../../docs/verification.md) and the [parity backlog](../../docs/heroui-parity.md); do not infer complete adapter parity from a passing build.
