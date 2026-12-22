# Agent instructions for `@umstack/web`

Read the [repository instructions](../../AGENTS.md) first. This package provides
native custom elements backed by `@umstack/core` styles and shared behavior.

## Source map

- `src/elements/um-<component>.ts`: `HTMLElement` subclasses and compound parts,
  including layout primitives (`um-layout.ts`: `um-stack`, `um-grid`,
  `um-container`, `um-aspect-ratio`) and application/navigation elements
  (`um-timeline.ts`, `um-key-value.ts`, `um-banner.ts`, `um-floating-action.ts`,
  `um-sidebar-nav.ts`).
- `src/elements/dialog.ts`, `collection.ts`, `autocomplete.ts`, and `avatar.ts`:
  Web-specific integration shared by related elements.
- `src/index.ts`: public classes/types, shared CSS, and registration import.
- `src/register.ts`: registration of `um-*` tags, including compound elements.
- `vite.config.ts` and `package.json`: build entries and public import subpaths.
- `src/__tests__/`: custom-element behavior and lifecycle regressions in jsdom.

## Component contracts

- Follow existing native-element and light-DOM patterns. Preserve the shared CSS
  classes and `data-*` attributes; do not introduce framework rendering APIs.
- Declare supported attributes in `observedAttributes`. Distinguish attribute
  presence, string values, and property-only rich values such as arrays/functions.
  Inspect each component's existing attribute semantics before extending them.
- Initialize in `connectedCallback`, react to live attribute/property changes,
  and release listeners, observers, timers, and controllers on disconnect.
  Reconnecting an element must not duplicate handlers or lose current state.
- Preserve consumer-provided nodes and input state when patching. Protect focus,
  selection ranges, entered values, native validity, and form-reset defaults.
- Use native controls and labels for form participation. Keep disabled and
  readonly behavior, helper associations, keyboard navigation, and ARIA states
  aligned with the rendered control rather than only the custom-element host.
- Reuse core state/controllers where the component already delegates behavior.
  Finish DOM and form-value synchronization before emitting change callbacks.
- Preserve each documented custom-event name, `detail` shape, bubbling,
  composition, and cancellation behavior; these are consumer-facing APIs.
- Dialog elements build on `UmDialogBase` and the core `DialogController`.
  Preserve accepted/rejected close requests, native form semantics, focus
  restoration, and cleanup rather than creating an independent overlay model.

## Adding or changing a component

1. Add or update its class and exported types under `src/elements/`.
2. Update `src/index.ts`, registration (including compound tags), Vite entries,
   and `package.json` subpath exports together. Preserve registration side effects
   declared in `package.json`.
3. Keep styles and reusable logic in `@umstack/core`; import component CSS using
   the established `@umstack/core/css/<component>` subpaths.
4. Update the relevant [component contract](../../docs/components/), playground
   example, and focused lifecycle/interaction tests when behavior changes.

## Validation

Run from the repository root:

```sh
pnpm --filter @umstack/web test
pnpm --filter @umstack/core build
pnpm --filter @umstack/web typecheck
pnpm --filter @umstack/web build
```

Core must be built for package-based type/build resolution; Web tests alias core
to source. A focused test can be selected with
`pnpm --filter @umstack/web test src/__tests__/um-input.test.ts`.
Use `pnpm build` for the workspace export check after public-entry changes.
jsdom tests prove DOM/event contracts, not native dialog, geometry, or real CSS
layout; follow root guidance for browser verification. The
[parity backlog](../../docs/heroui-parity.md) records outstanding cross-adapter
work; do not infer support from another adapter's implementation.
