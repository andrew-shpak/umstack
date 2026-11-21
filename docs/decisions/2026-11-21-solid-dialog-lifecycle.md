# Use the native dialog controller in Solid

Date 2026-11-21

Solid Modal previously depended on the consuming page registering `um-modal`. Solid Drawer and AlertDialog rendered native dialogs, but a click on the dialog's interior padding could be treated as a backdrop click. They also lacked shared form-action, accessible-association, and native-close handling.

All three now render one `<dialog>` and use the core `DialogController`. The Solid binding takes its open state from current props, reads callbacks at request time, and disposes the binding with the owning Solid component. For a native `close()` it checks the current owner state after the callback, reopening only if `open` is still true. Header and body changes update accessibility associations on the existing node.

Solid's existing dismissal flags and their defaults apply to each component. Modal refs now receive the native dialog element. Drawer `onClose` continues to report close requests. `onOpenChange` supplies the close reason and return value as its second argument. `initialFocus` and `restoreFocus` control focus behavior. Native form validation precedes close requests for `method="dialog"` actions.

The supported Solid 1.x release remains 1.9.20. Its upstream changes cover Trusted Types policy setup and server-side subscriptions. The adapter uses neither integration directly. Vite plugin 2.11.17 already improves jsdom dependency inlining and resolves optional DOM matchers per workspace package. Solid 2 changes the renderer package, JSX types, scheduling and effects, which remain a separate migration. [Solid 1.9.20 release](https://github.com/solidjs/solid/pull/5081) · [Vite plugin 2.11.17 release](https://github.com/solidjs/solid-vite-plugin/releases/tag/vite-plugin-solid@2.11.17) · [Solid 2 migration guide](https://github.com/solidjs/solid/blob/main/documentation/solid-2.0/MIGRATION.md)

The Solid build, typecheck, and 62 unit tests passed. The new unit cases use jsdom dialog method doubles for callback ordering, ownership, associations, and cleanup. Playwright cases exercise native validation, focus, pointer dismissal, and controlled reopening in the Solid playground. The existing application component contract covers the six shared Solid component families, with new Playwright coverage for CopyButton clipboard writes and status feedback.
