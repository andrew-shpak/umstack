# Dialogs

Modal, Drawer, and AlertDialog use the same native dialog controller across all seven adapters. Use each framework's visibility binding and dismissal options. The playground includes runnable examples for every adapter on all three component pages.

## Web Components

`um-modal`, `um-drawer`, and `um-alert-dialog` keep one native modal dialog and preserve their child nodes, form values, and event listeners when attributes change or the host reconnects. On browsers that support `Element.moveBefore()`, moving an open dialog host within the same connected tree also preserves its modal state, input focus, and opener.

```html
<um-alert-dialog id="confirmation" initial-focus="#cancel">
  <um-alert-dialog-heading>Save changes?</um-alert-dialog-heading>
  <um-alert-dialog-body>
    <form method="dialog">
      <label>Comment <input name="comment" required></label>
      <button id="cancel" type="button" data-dialog-close="cancel">Cancel</button>
      <button value="confirmed">Confirm</button>
    </form>
  </um-alert-dialog-body>
</um-alert-dialog>
```

Open through the `open` attribute/property or `showModal()`. `close(value)` closes programmatically and preserves the supplied native return value. `requestClose()` requests an action close. Buttons with `data-dialog-close="value"` and native `method="dialog"` forms request closure with their action value; native form validation still runs before submission.

`um-open-change` is a bubbling, composed, cancelable event with `{ open: false, reason, returnValue }`. Accepted requests remove the host's `open` attribute automatically. A listener can call `preventDefault()` to keep the dialog open. Existing listeners that remove `open` themselves continue to work. A prevented native `close` request reopens the dialog after the native close has occurred.

`um-close` reports an actual close with `{ reason, returnValue }`. Reasons are `escape`, `backdrop`, `action`, `native`, or `programmatic`. Programmatic closing does not emit a close request. Reopening clears the previous return value.

| Behavior | Modal | Drawer | AlertDialog |
| --- | --- | --- | --- |
| Backdrop dismissal by default | Yes | Yes | No; opt in with `dismissable` |
| Escape dismissal by default | Yes | Yes | No; opt in with `keyboard-dismiss` |
| `no-dismiss` | Disables backdrop dismissal | Disables backdrop and Escape dismissal | Disables backdrop dismissal |
| `no-keyboard-dismiss` | Disables Escape | Disables Escape | Disables Escape |
| Built-in close button | Yes | Yes | No |

AlertDialog's explicit-action default now matches the existing Remix AlertDialog default. Modal and Drawer retain their dismissal defaults. `hide-close-button` hides the built-in button without replacing the content. A backdrop click must start and end outside the dialog bounds; clicking interior padding or dragging out of the dialog does not dismiss it.

The dialog derives its accessible name and description from the corresponding header/heading and body elements. Caller IDs and classes are preserved, and associations track content changes. `aria-label`, `aria-labelledby`, and `aria-describedby` on the host override the automatic associations. Supply an explicit accessible name when there is no heading. `initial-focus` accepts a selector inside the dialog; native focus handling applies when it is absent. Closing restores the opener when it is still connected and focus has not moved to another external element.

## Remix

`Modal`, `Drawer`, and `AlertDialog` accept controlled `open` or uncontrolled `defaultOpen`. `defaultOpen` initializes once. A controlled dialog remains open until its owner supplies `open={false}`; an uncontrolled dialog handles accepted close requests internally. Native `method="dialog"` forms and `data-dialog-close` actions use the same close contract as Web components.

```tsx
import { on } from '@remix-run/component'
import type { Handle } from '@remix-run/component'
import { Modal, ModalHeader, ModalBody } from '@umstack/remix/modal'

export function ConfirmDraft(handle: Handle) {
  let open = false
  let result = ''
  return () => (
    <div>
      <button mix={[on('click', () => { open = true; handle.update() })]}>Review draft</button>
      <Modal open={open} initialFocus="#cancel-draft"
        onOpenChange={next => { open = next; handle.update() }}
        onClose={details => { result = details.returnValue; handle.update() }}>
        <ModalHeader>Save draft?</ModalHeader>
        <ModalBody>
          <form method="dialog">
            <label>Comment <input name="comment" required /></label>
            <button id="cancel-draft" type="button" data-dialog-close="cancel">Cancel</button>
            <button value="saved">Save</button>
          </form>
        </ModalBody>
      </Modal>
      <output>{result}</output>
    </div>
  )
}
```

`onOpenChange(open, details)` reports a close request; `onClose(details)` reports an actual close. `details` contains `reason` and `returnValue`. Existing callbacks that only accept the first argument continue to work. For native closes, the request is delivered before the actual-close callback so the latter can reopen the dialog. A controlled owner that rejects a native close causes the dialog to reopen; the actual native close still generates `onClose`.

`onBeforeClose(details)` can return `false` to reject a request before `onOpenChange`. It does not prevent an authoritative `open={false}` prop update. Action details are retained until the owner commits its next update. An update that keeps the dialog open clears the pending request, so a later independent prop-driven close reports `programmatic`. Changing `open` directly does not emit `onOpenChange`.

Appearance and dismissal options can be supplied in `setup` or as current props. Current props take precedence and update the existing dialog in place. Modal defaults to backdrop and Escape dismissal. Drawer has the same defaults; `dismissable={false}` also disables Escape unless `keyboardDismissDisabled={false}` is explicitly supplied. AlertDialog defaults to `dismissable={false}` and `keyboardDismissDisabled={true}`. Modal and Drawer support `hideCloseButton` without replacing the content.

All three accept `id`, `class`, root `mix`, `aria-label`, `aria-labelledby`, `aria-describedby`, and `initialFocus` as a selector or a callback returning an element inside the dialog. Headers/headings and bodies receive automatic accessible associations when explicit labels are absent. `restoreFocus={false}` disables the controller's extra focus restoration; the browser's native dialog behavior still applies.

Bindings are released on unmount, including nested dialogs. Caller children, form values, and focus survive prop updates. The playground includes actual Remix examples with controlled requests, required forms, current callbacks, native closing, nested `defaultOpen` dialogs, and route cleanup.

## React, Vue, Svelte, Solid, and Angular

Compose a header or heading and body to give the dialog an accessible name and description. Each adapter supports explicit ARIA associations. Use a native `form` with `method="dialog"` for a validated submit action, or add `data-dialog-close="value"` to a `type="button"` action. The controller carries the action value through to the native dialog's `returnValue`. Closed dialogs are hidden and removed from the tab order by shared CSS.

| Adapter | Visibility and close events | AlertDialog dismissal default |
| --- | --- | --- |
| React | `open` or `defaultOpen`, `onOpenChange(open, details)` and optional `onBeforeClose(details)`. Modal and AlertDialog use `onClose(details)` for completed closure. Drawer uses `onClose()` for requests and `onAfterClose(details)` for completion. | Backdrop and Escape are enabled. Set `dismissable={false}` and `keyboardDismissDisabled` to require an action. |
| Vue | `v-model:open` updates visibility. A one-way owner can accept or decline `update:open`. `close` exposes the native event and `event.target.returnValue`. | Backdrop and Escape are enabled. Set `noDismiss` and `noKeyboardDismiss` to require an action. |
| Svelte | `bind:open` updates visibility and `onOpenChange(open, details)` reports requests. Drawer also has `onClose(details)` for dismissal. | Backdrop is enabled and Escape is disabled. Set `noDismiss` to require an action. |
| Solid | `open` is controlled and `onOpenChange(open, details)` reports requests. Drawer's `onClose()` also reports requests. | Backdrop and Escape are enabled. Set `noDismiss` and `noKeyboardDismiss` to require an action. |
| Angular | `[(open)]` updates the model. `(openChange)` reports the new Boolean value once. | Backdrop is enabled and Escape is disabled. Set `noDismiss` to require an action. |

React, Vue, Svelte, and Solid support `initialFocus` for a target inside the dialog and `restoreFocus` to control the controller's extra focus restoration. Angular supports native `autofocus` in projected content. React and Solid Modal now forward refs to the native `<dialog>` element. Angular Modal retains the `um-mdl` selector and renders a native `<dialog>` in its template.
