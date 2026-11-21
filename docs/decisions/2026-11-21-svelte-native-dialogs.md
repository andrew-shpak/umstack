# Share the native dialog lifecycle in Svelte

Svelte Modal previously notified `onOpenChange` both when it requested dismissal and when the browser later emitted `close`. Drawer and AlertDialog had no native close listener, leaving their bound state open when callers closed the native dialog. Dismissal also depended on the event target, which could treat interior dialog padding as the backdrop.

Modal, Drawer, and AlertDialog now share core's `DialogController`. A Svelte attachment owns one controller for the dialog element and aborts it on teardown. Its nested effect commits current options without reconnecting the listeners or replacing children. This enables automatic header and body associations, the shared focus loop, opener restoration, bounds-checked backdrop dismissal, and native dialog-form actions.

All three retain `bind:open` and their existing dismissal defaults. An external write to `open` does not send an `onOpenChange` request. Dismissals send one `onOpenChange(false, details)` call with the reason and return value, and Drawer reports dismissal completion with `onClose(details)`. Existing callbacks may ignore the new details. All three accept optional `initialFocus` and `restoreFocus`. Svelte AlertDialog retains backdrop dismissal unless `noDismiss` is set, and blocks Escape by default.

The [Svelte 5.59.0 release](https://github.com/sveltejs/svelte/releases/tag/svelte%405.59.0) adds custom renderers and [5.59.1](https://github.com/sveltejs/svelte/releases/tag/svelte%405.59.1) aligns the `hydrate` and `mount` type parameters. The native DOM adapter continues to use the standard renderer and mounts its playground example without hydration. The implementation uses [the documented Svelte attachment lifecycle](https://svelte.dev/docs/svelte/%40attach).

The Svelte unit suite exercises bound state, callback counts, dynamic labels, focus restoration, form events, and teardown. Its jsdom tests substitute dialog open and close methods. The playground's Chromium tests exercise native dismissal, form validation, focus traversal, and backdrop hit testing.
