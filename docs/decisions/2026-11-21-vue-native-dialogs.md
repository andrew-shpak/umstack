# Share the native dialog lifecycle in Vue

Modal, Drawer, and AlertDialog now connect one core `DialogController` to the mounted native dialog. The controller intercepts dismissal requests before native state changes, derives text associations from header and body slots, handles dialog form and button actions, and releases listeners and focus on unmount. A Vue post-render effect updates controller options after template refs and slot DOM have been applied.

Keep the existing `v-model:open` and native `close` event. A bound owner accepts a close by updating the model. If the model is still open after Vue's next tick, the binding clears the rejected action value and reopens a dialog that already closed natively. A prop-driven close does not request another model update. The dialog's native `returnValue` preserves accepted action values.

Chromium can run Vue's queued updates between native event listeners. Pause synchronization during a native close until the component emits the original event, so its listener sees the native return value before a rejected close reopens the dialog.

Keep Vue's current dismissal defaults and flags. Modal and Drawer treat `noDismiss` as a backdrop and Escape guard. AlertDialog's `noDismiss` guards the backdrop, and `noKeyboardDismiss` guards Escape. Modal also accepts `noKeyboardDismiss`. The three components accept `initialFocus` and `restoreFocus`; explicit ARIA attributes take precedence over associations derived from slots.

Vue NavLink forwards native attributes such as `target` and `rel` to its anchor. The component still controls its disabled `href`, tab order, and activation.

Vue 3.5.46 remains the latest stable npm release. Its compiler, hydration, and runtime fixes require no Vue dialog API changes. [Vue 3.5.46 changelog](https://github.com/vuejs/core/blob/v3.5.46/CHANGELOG.md#3546-2026-11-20)

Vue unit tests cover model ownership, native-close reconciliation, form return values, slot labels, dismissal flags, and anchor attributes. The playground Chromium specs exercise actual Escape behavior, form validation, focus restoration, and the difference between backdrop clicks and drags.
