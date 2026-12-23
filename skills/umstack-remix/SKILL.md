---
name: umstack-remix
description: This skill should be used when the user asks to "use @umstack/remix", "add umstack to Remix 3", "wire a Remix component", or fix setup props, state updates, events, forms, or dialogs in a Remix 3 application using umstack. Prevents mixing React APIs with the imperative @remix-run/component model.
---

# Consume umstack in Remix 3

Use the `@umstack/remix` adapter with `@remix-run/component`. Treat Remix 3 as its own component runtime. Never import `react` or `react-dom`, introduce React hooks, or use the `remix` meta-package for this integration.

## Discover the current API

1. Inspect the application's installed adapter and runtime versions.
2. Call the umstack MCP `get_setup` with `framework: "remix"`, then `get_component` for the requested component slug with the same framework. Use `list_components` to discover valid slugs.
3. Check the returned public export, setup interface, render-props interface, callbacks, and supporting CSS. Prefer installed declarations if the MCP server packages a different library version.
4. Use `@umstack/core/css` from the application's global style entry, or inspect component dependencies before adopting selective styles. Read the companion `umstack-components` skill for shared styling.

## Keep setup and rendering separate

An umstack Remix component has two stages:

- A function receives `handle: Handle<Props>` once for a mounted instance. Initial setup options are available at `handle.props.setup`.
- Its returned zero-argument function reads changing values from `handle.props` and returns JSX. Context providers use `Handle<Props, ContextValue>`; the first generic is always props.

Pass setup-only values through the JSX `setup` prop. Pass changing values and callbacks as ordinary JSX props. Read the actual interfaces; some components intentionally also expose configuration through render props.

For example, `ButtonSetup` owns `color`, `variant`, and `type`, while `ButtonProps` owns `disabled`, `loading`, children, and `mix`. `InputSetup` owns `type` and `labelPlacement`; `InputProps` owns `value`, `label`, and `onValueChange`. Putting a setup-only value directly on the JSX component can silently produce the wrong appearance or fail typechecking.

Do not capture changing parent values in one-time setup and expect them to stay synchronized. If a setup-only choice must change, inspect supported update behavior before assuming that changing the `setup` object reinitializes a mounted component.

Read [references/remix-patterns.md](references/remix-patterns.md) for a concrete composition using public imports.

## Manage state and events

- Keep local state in variables captured by the render closure. Call `handle.update()` after state changes that affect rendered output.
- Use the callback declared by a control for controlled state, such as `Input`'s `onValueChange`. Feed the changed value back into the next render.
- Attach DOM event behavior with `mix={[on('event', handler)]}`. Import `on`, `ref`, `Handle`, and other runtime utilities from `@remix-run/component`.
- Use `ref()` when native element access or lifecycle-bound listeners are needed. Bind listeners with the provided abort signal so remounts do not accumulate listeners.
- Preserve a component's supplied focus and form behavior. Do not attach competing handlers to generated internal elements when a public callback exists.

## Compose dialogs and forms

Read each dialog's current props. `Modal`, `Drawer`, and `AlertDialog` expose controlled `open` and uncontrolled `defaultOpen` modes through the shared dialog contract. For a controlled dialog, implement `onOpenChange` to update state and call `handle.update()`; leaving `open` unchanged keeps ownership with the parent.

Use the matching exported header, body, and footer components. Supply `aria-label` or connect `aria-labelledby` to a visible heading. Use native form semantics and public close behavior such as `data-dialog-close` where appropriate. Distinguish a request to change open state from an actual close notification.

For ordinary submit actions, set `Button`'s setup `type` to `submit`; the default button type is `button`. Give controls names when they must participate in `FormData`. Avoid replacing a controlled value with an uncontrolled default to hide synchronization problems.

## Verify

Run the application's normal build and typecheck. In this library's own workspace, use pnpm and the package scripts, not npm/yarn or a globally installed `tsc`. For behavior changes, run the relevant focused tests and task-authorized browser checks. Confirm setup values, value round-trips, submission, disabled/loading behavior, and dialog focus/close behavior.

Keep evidence precise: source lookup and typechecking validate APIs, while user interactions require runtime verification. Preserve the host project's instructions and do not rewrite its architecture solely to fit an example.
