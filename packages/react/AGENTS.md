# Agent instructions for @umstack/react

Applies to this package and every component in `src/`. Also read the [root guidance](../../AGENTS.md).

## Runtime and component structure

- This package uses React and its JSX runtime. The Remix adapter's `Handle`, `mix`, and no-hooks rules do not apply here.
- Preserve React-facing names such as `className`, `children: ReactNode`, typed callbacks, and ref props. Merge internal refs with both callback and object refs when a component needs its own DOM access.
- All components in this package render native HTML controls directly and use React handlers, context, and hooks; none wrap `um-*` custom elements.
- When programmatically updating an `<input>` or `<textarea>` value (such as clearing or stepping), use the shared `setNativeValue` helper in `src/native-value.ts` so React's change tracker reports the update once. For uncontrolled controls that track React state alongside native form elements, subscribe to form resets via `observeFormReset` in `src/form-reset.ts`.
- Effects that install listeners must remove them and track current callback dependencies. Keep imperative DOM properties, such as a checkbox's `indeterminate`, synchronized with props.
- Preserve controlled/default-value behavior, disabled/read-only guards, form semantics, keyboard navigation, accessible names, and focus behavior.

## Source map and shared contracts

- `src/<component>.tsx` contains components and their props interfaces; `src/index.ts` exports the public API.
- Import shared types, helpers, and styling from `@umstack/core` and `@umstack/core/css/<component>`. Preserve shared classes, `data-*` attributes, CSS variables, and slots.
- Prefer existing shared state/controller helpers for behavior common to adapters. Check [parity notes](../../docs/heroui-parity.md) and the target source before assuming another adapter's API or feature is implemented here.
- Modal, Drawer, and AlertDialog use `useDialog` with the shared core `DialogController`. Preserve owner control of `open`, each component's dismissal defaults, and Drawer's legacy `onClose` request callback when updating the binding.
- `@umstack/react` has no runtime dependency on `@umstack/web` and does not require custom-element registration.

## Adding or changing a component

1. Follow the target component's public API and export its function and props types from `src/index.ts`.
2. For a new public subpath, add its entry to `vite.config.ts` and `package.json`, checking both runtime and declaration paths.
3. Keep shared visual contracts in core; avoid duplicating CSS inside React components.
4. Update relevant [component docs](../../docs/components/) and examples when behavior changes. Do not claim React coverage from Web or Remix demos/tests.

## Verification

Run from the repository root:

```sh
pnpm --filter @umstack/core build
pnpm --filter @umstack/react typecheck
pnpm --filter @umstack/react build
```

Run `pnpm build` when public entry points change; it checks the workspace's emitted package exports.

- `pnpm --filter @umstack/react test` mounts shared application components and the dialog family in React StrictMode under jsdom. Dialog tests simulate the native methods. Use Chromium E2E for browser modality, keyboard focus, and real form validation.
- Use React-specific runtime regressions when adding behavioral coverage; Web/Remix suites do not mount these React components.
- `tsconfig.json` owns the React JSX settings instead of inheriting the root Remix JSX configuration. Keep React and React DOM external in the Vite library build.
- Use `pnpm` and the existing `tsc` scripts. Do not edit generated `dist/` output or add browser/E2E runs unless requested.

## Shared application components

EmptyState, Stat, CopyButton, SearchInput, Stepper/StepperItem, NavLink, Stack, Grid, Container, AspectRatio, Timeline/TimelineItem, KeyValue/KeyValueItem, Banner, FloatingAction, SidebarNav/SidebarNavGroup, Calendar, DateInput, MultiAutocomplete, Pagination, and CheckboxGroup/Checkbox render native HTML and use core state/helpers. `src/hooks.ts` (exported from root and `./hooks`) provides `useDisclosure`, `useCopy`, `useDebouncedValue`, `useHotkey`, `useInteractOutside`, `useElementSize`, `useAnnouncer`, `useMediaQuery`, and `useReducedMotion`.

`pnpm --filter @umstack/react test` runs a jsdom suite that mounts these components and hooks in React StrictMode against the shared core contracts (`application-components-contract`, `hooks-contract`, `layout-components-contract`, `date-collection-contract`, `pagination-contract`, `checkbox-group-contract`, and `media-query-contract`), along with React-specific SSR, hydration, StrictMode, and latest-callback regressions. Focused jsdom regressions also cover Button/ButtonGroup (native button/link, context, ripple, SSR/hydration), Input (controlled/uncontrolled, clearing, password reveal, FormData/reset, SSR/hydration), RadioGroup (generated name, ARIA attributes, `onValueChange`), NumberInput (stepping and arrow keys), InputOTP (positional editing, autofill, FormData, reset, `onComplete`), Upload selection, Textarea clearing, Slider fill and reset, Snippet copy, Chip close, and disabled Accordion items.

`dragenter`/`dragover` are continuous-priority events in React: wrap their dispatch in `act()`, since `flushSync` does not flush the resulting state update.
