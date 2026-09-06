# Toast

Available from `@umstack/remix/toast`, `@umstack/web/toast`, and the main package exports. Styles are available at `@umstack/core/css/toast`. Import `@umstack/web` to register `um-toast` and `um-toast-region`.

## Web Components

```html
<um-toast-region placement="top-right" label="Notifications"></um-toast-region>
```

```ts
import type { UmToastRegion } from '@umstack/web'

const region = document.querySelector<UmToastRegion>('um-toast-region')!
const toast = region.addToast({
  title: 'Saved',
  description: 'Your changes are safe.',
  color: 'success',
  duration: 5000,
})
```

`addToast(options)` accepts `title`, `description`, `color`, `variant`, `duration`, and `closeable`, and returns the created `UmToast`. Added toasts are closeable by default. Declarative `<um-toast title="Saved" closeable duration="5000">` uses the same behavior; the `closeable` attribute controls its close button. Region contents and toasts persist across reconnects, and toasts appended to the region host are adopted into its positioned wrapper.

A close button or timeout dispatches a cancelable, bubbling `um-dismiss` event with `{ reason: 'close' | 'timeout' }`. An uncanceled request removes the toast. Use `event.preventDefault()` when the application owns removal or an exit animation. Dismissal stops the current countdown; changing `duration` starts a new one. Calling `toast.dismiss()` requests the same close behavior.

If a close removes the focused toast, focus moves to another toast's close button when available, or back to the element from which focus entered the toast. Close buttons are `type="button"` and do not submit enclosing forms.

## Remix

```tsx
import type { Handle } from '@remix-run/component'
import { Toast, ToastRegion } from '@umstack/remix'

export function SaveNotice(handle: Handle) {
  let visible = true
  return () => (
    <ToastRegion setup={{ placement: 'top-right' }}>
      {visible && <Toast setup={{ color: 'success', closeable: true }}
        title="Saved" duration={5000}
        onClose={() => { visible = false; handle.update() }}>
        Your changes are safe.
      </Toast>}
    </ToastRegion>
  )
}
```

Remix calls the current `onClose` callback and leaves removal and focus restoration to the parent. `duration`, `title`, `icon`, `children`, `class`, and `onClose` are render props; `color`, `variant`, and `closeable` are setup options. `ToastRegion` accepts a `label` render prop, defaulting to `Notifications`.

## Timing and presentation

Both adapters default to 5000 milliseconds. Zero, negative, or non-finite durations disable automatic dismissal. Pointer hover, keyboard focus, and hidden documents pause the countdown independently. Clearing one reason does not resume while another is active. Web Component disconnection also pauses, and reconnection resumes remaining time. Remix disposal stops the countdown and removes listeners. Changing duration restarts the countdown while retaining active pause reasons.

The progress indicator follows the timeout and pauses with it. Regions support `top-right`, `top-left`, `top-center`, `bottom-right`, `bottom-left`, and `bottom-center`; the default is `bottom-right`. `label` names the region. Web and Remix regions use a manual native popover in the browser's top layer so ancestor stacking contexts cannot put page headers over the notifications. Toast content uses the existing alert semantics.

The playground demonstrates timed and persistent notifications. Unit and Chromium tests cover insertion, current callbacks, duration changes, independent pause reasons, removal, cancellation, cleanup, and keyboard focus. Promise/loading handling, stacking limits, exit transitions, and the broader HeroUI toast surface remain part of the parity backlog.
