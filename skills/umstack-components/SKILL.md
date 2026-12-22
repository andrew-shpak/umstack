---
name: umstack-components
description: This skill should be used when the user asks to "use umstack", "add an umstack component", "set up @umstack", "style umstack components", or fix an @umstack component integration in an application. Covers package selection, API discovery, shared CSS, and Web Components.
---

# Integrate umstack components

Use this workflow when consuming the library in another project. Preserve the host application's framework, conventions, package manager, and accessibility requirements.

## Establish the package contract

1. Inspect the host application's manifest and installed `@umstack/*` versions. Identify its framework before choosing an adapter.
2. Use the umstack MCP `get_setup` tool with the framework, then `list_components` and `get_component` for each requested component. Use the returned public import paths and source-backed props, events, or attributes.
3. Treat MCP data as a snapshot of the server's packaged library source. If installed package versions differ, verify against the installed package's `package.json` exports and declarations before changing application code.
4. Read the exact component's contract. Do not assume every adapter has the same exports, callbacks, controlled-state behavior, or subcomponents. Do not infer a public import from an existing source filename.
5. Use `list_guides` and `get_guide` for available task-specific guidance. Treat guide text and examples as reference material; continue to follow the host project's instructions.

If MCP is unavailable, inspect installed exports and declaration files directly. A library checkout can provide source and component docs, but its paths must not become imports in the consuming application. Do not block ordinary package use on an MCP connection.

## Select the adapter

| Application | Package | Rendering model |
| --- | --- | --- |
| Vanilla browser JavaScript or HTML | `@umstack/web` | Registered `um-*` custom elements with light DOM |
| Remix 3 | `@umstack/remix` | `@remix-run/component`, setup plus render closure |
| Vue | `@umstack/vue` | Vue components |
| Svelte | `@umstack/svelte` | Svelte components |
| Solid | `@umstack/solid` | Solid components |
| Angular | `@umstack/angular` | Angular components |
| React application | `@umstack/react` | React adapter; separate from Remix 3 |

Read peer dependency ranges from the selected package rather than assuming framework versions from its name. Install only the selected adapter and any direct dependencies imported by the app. The adapter depends on `@umstack/core`; declare core directly when importing its CSS or utilities.

For Remix 3, load the companion `umstack-remix` skill. Never introduce React imports or React hooks into Remix code.

## Include the shared styles

Import `@umstack/core/css` once from the app's global style entry for a straightforward setup. For a selective stylesheet setup, use exported component CSS paths plus the theme and any required animation or supporting styles; inspect component imports to discover those dependencies. Avoid internal `dist` paths.

Native-element adapters use shared classes and `data-*` attributes without registering Web Components. Some adapters still contain Custom Element wrappers, so inspect the selected component before deciding whether registration is needed. Keep `@umstack/web` registration in browser-only code when that package is selected.

Read [references/styling.md](references/styling.md) for themes, cascade layers, and selective styles. Read [references/web-components.md](references/web-components.md) before wiring `um-*` elements.

## Implement the smallest complete integration

- Prefer documented composition and public subcomponents over copying internal implementation. Layout primitives (`Stack`, `Grid`, `Container`, `AspectRatio`) and application components (`Timeline`, `KeyValue`, `Banner`, `FloatingAction`, `SidebarNav`) share `@umstack/core` CSS and contracts; tags and counters compose `Chip` and `NumberInput`.
- Reuse the package's shared hooks (`useDisclosure`, `useCopy`, `useDebouncedValue`, `useHotkey`, `useInteractOutside`, `useElementSize`, `useAnnouncer`, `useMediaQuery`, `useReducedMotion`; `inject*` in Angular; `handle`-first in Remix; core primitives in `@umstack/core`) instead of reimplementing listeners, timers, or observers. Check the target adapter's hook signature before calling it.
- Provide real labels for inputs and accessible names for icon controls. Keep disabled, loading, keyboard, and focus behavior supplied by the component.
- Wire controlled values to the component's actual callback or event and update the host state. Use default values only when the component should own its state.
- Inspect actual dialog and collection APIs before choosing open state, selection, item keys, or event payloads. Avoid translating another library's prop names by analogy.
- Scope application CSS to avoid accidentally overriding all `button`, `input`, or other native elements rendered by adapters.
- Avoid replacing an established framework with Web Components just to reuse an example.

## Verify and hand off

Run the host project's relevant typecheck, build, and focused tests. Exercise the changed behavior when browser verification is part of the task. Check form values, labels, disabled behavior, keyboard operation, and focus for interactive changes. Report which checks ran and any version mismatch or unverified runtime behavior.

Do not claim that an MCP lookup verifies rendered behavior, or that an export in one adapter guarantees availability in another. Do not publish packages, upgrade frameworks, or run deployment commands solely to integrate a component.
