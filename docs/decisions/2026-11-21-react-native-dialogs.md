# Use the native dialog controller for React overlays

Date: 2026-11-21

## Decision

React Modal, Drawer, and AlertDialog use the core `DialogController`. Modal now renders a native `dialog` and native slots, so a React consumer can open it on the browser's top layer without Custom Element registration. Drawer and AlertDialog reuse the controller's accessible labels, backdrop geometry, separate keyboard and pointer dismissal policies, action handling, and focus lifecycle.

A React layout effect connects an abortable controller to each mounted dialog and commits props after each render. A controlled owner decides when to accept a close request. In uncontrolled mode `defaultOpen` supplies the initial open state, and the component closes after accepted requests. A native close can bypass state, so the binding reconciles the native element with the owner's next commit. Explicit refusal through `onBeforeClose` clears the pending request. Form validation and submitter values come from native `method="dialog"` forms.

[React 19.3](https://react.dev/blog/2026/09/09/react-19-3#changelog) replays effects in Strict Mode during hydration. The controller cleanup aborts subscriptions and closes the dialog without public callbacks before it reconnects. The hydration regression mounts server markup and exercises this replay. The [React 19.3.1 changelog](https://github.com/react/react/releases/tag/v19.3.1) describes a Server Components transport change.

## Boundaries

Drawer keeps `onClose()` as a request callback and exposes `onAfterClose(details)` for actual closure. Modal and AlertDialog use `onClose(details)` for actual closure. The existing React dismissal defaults and flags remain supported. For an explicit-action AlertDialog, pass `dismissable={false}` and `keyboardDismissDisabled`.

With a controlled Modal, accept closure by changing `open` to `false` in response to `onOpenChange`. Consumers that previously observed `um-modal` DOM or custom events should use the native dialog ref and React callbacks. A selector or callback can set initial focus, and slot IDs can override generated accessible associations.

## Verification

The React jsdom suite covers native element wiring, accessible associations, lifecycle teardown and hydration replay, focus targeting and restoration, controlled close details, and uncontrolled state. The Playwright spec uses actual React dialogs in the playground to exercise native constraint validation, controlled refusal and acceptance, backdrop hit testing, Escape, and focus return.
