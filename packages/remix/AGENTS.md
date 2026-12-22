# Agent instructions for @umstack/remix

Applies to this package and every component in `src/`. Also read the [root guidance](../../AGENTS.md).

## Runtime and component structure

- This is the Remix 3 adapter. Import rendering APIs and types from `@remix-run/component`; never use React hooks or import `react`/`react-dom` here.
- Components receive one `handle: Handle<Props>` and return a zero-argument render function that reads `handle.props`. Context providers use `Handle<Props, ContextValue>`; the first generic is props. Most components accept a typed `setup` property, read once from `handle.props.setup`, alongside their changing `*Props`. Several newer components expose only a props interface.
- Keep construction-time configuration in setup and read changing values and callbacks from `handle.props` in the render closure. Do not capture the first render's handler or treat setup as reactive.
- Keep local state in the component closure and call `handle.update()` after mutations that affect rendering. Use `handle.queueTask()` for work that requires the reconciled DOM.
- Bind events with `mix={[on(...)]}` and obtain DOM nodes with `ref(...)`. Preserve caller-provided mixins when combining internal behavior.
- Tie listeners, observers, subscriptions, and delayed work to the `ref` abort signal or `handle.signal`; clear retained nodes on disposal. Use existing context patterns for compound components.

## Source map and shared contracts

- `src/<component>.tsx` contains components and public setup/props types; `src/index.ts` is the public barrel.
- `src/layout.tsx` exports `Stack`, `Grid`, `Container`, and `AspectRatio` (`./layout`); `src/timeline.tsx`, `src/key-value.tsx`, `src/banner.tsx`, `src/floating-action.tsx`, and `src/sidebar-nav.tsx` provide the matching application components with direct props (no `setup` wrapper) and forwarded `class`/`mix`.
- `src/hooks.ts` (`./hooks` and root barrel) exports `useDisclosure`, `useCopy`, `useDebouncedValue`, `useHotkey`, `useInteractOutside`, `useElementSize`, `useAnnouncer`, and re-exports `useMediaQuery` and `useReducedMotion` from `src/media-query.ts`. Hooks take `handle` first, read changing inputs via accessors, schedule browser work in `handle.queueTask`, and clean up on `handle.signal` abort.
- `src/dialog.ts` binds native dialogs to the shared `DialogController`; `src/collection.ts` adapts shared collection behavior. Reuse these seams when changing their consumers.
- Behavior shared across adapters belongs in `@umstack/core`: selection, pagination, dates, autocomplete, uploads, timers, and dialog control already have shared helpers/controllers.
- Import styles through `@umstack/core/css/<component>`. Preserve shared classes, `data-*` attributes, slots, and CSS variables instead of adding adapter-specific copies of the stylesheet.
- Preserve controlled/default-value distinctions. A callback requests a change; the owner can retain a controlled value. Keep native form values and validity synchronized before notifying consumers.
- Preserve accessible names, helper associations, keyboard navigation, disabled/read-only guards, and focus restoration. Avoid remounting interactive content just to update state.

## Adding or changing a component

1. Update the component and export its function plus public setup/props types from `src/index.ts`.
2. For a new public subpath, add matching entries in `vite.config.ts` and `package.json`; ensure emitted runtime and declaration paths match.
3. Update the appropriate [component docs](../../docs/components/) and [playground registry](../../playground/src/registry.ts), examples, or previews when the public behavior changes.
4. Add focused regressions to `src/__tests__/` for changed behavior, including current callbacks, controlled rejection, form/reset semantics, and cleanup where relevant.

## Verification

Run from the repository root:

```sh
pnpm --filter @umstack/core build
pnpm --filter @umstack/remix typecheck
pnpm --filter @umstack/remix test
pnpm --filter @umstack/remix build
```

For a focused regression, use e.g. `pnpm --filter @umstack/remix test -- src/__tests__/input.test.tsx`.
Run `pnpm build` for public entry-point changes; it also checks the workspace package exports.

- `vitest.config.ts` uses the Remix JSX runtime, aliases core to source, and runs in jsdom. Tests mount via `createRoot()` and dispose the root afterward.
- `src/__tests__/setup.ts` provides only missing stylesheet-adoption support; individual suites stub other missing browser APIs where needed.
- jsdom checks do not establish layout, native top-layer behavior, or actual focus/pointer behavior. Browser coverage lives in `../../e2e/`; run it only when requested and report it separately.
- Use `pnpm` and the existing `tsgo` scripts. Do not edit generated `dist/` files or replace the individual `@remix-run/*` dependencies with the `remix` meta-package.
