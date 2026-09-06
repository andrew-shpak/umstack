# Web dialogs

`um-modal`, `um-drawer`, and `um-alert-dialog` keep one native modal dialog and preserve their child nodes, form values, and event listeners when attributes change or the host reconnects.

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

This controller integration applies to the Web components. Other adapters retain their existing implementations. Shared CSS also hides closed native dialogs so their controls do not remain in the layout or tab order.
