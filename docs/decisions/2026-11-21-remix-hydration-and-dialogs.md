# Preserve Remix form edits during hydration

Remix 1.3.0 is the current published component runtime and already satisfies the adapter's peer range. Its release adds input event replay for edits made before hydration and aligns native select initialization on the server and client. The native select adapter already supplies the winning value and keeps its single-selection API. The navigation pending event and frame hooks remain available to consumers through the Remix runtime. [Remix 1.3.0 changelog](https://github.com/remix-run/remix/blob/main/packages/component/CHANGELOG.md#v130)

SearchInput binds its shared controller before Remix dispatches the replay. The controller's first sync used to overwrite the DOM edit before the input handler could read it. The Remix binding now preserves the value and selection across that initial sync. Remix still dispatches the event, and the existing controller handles the value callback, controlled ownership, and search debounce.

Modal, Drawer, and AlertDialog now emit explicit accessible name and description attributes in server-rendered markup. `DialogController` continues to derive associations from children after mounting and to open dialogs through `showModal()`.

Remix typecheck and all 318 package tests passed. New tests hydrate a server-rendered search field, check the native Select's submitted and selected values from server output, and exercise explicit and derived dialog labels. Three Playwright cases cover rejecting and accepting a keyboard form submission, preserving the draft and focus during rejection, and restoring focus after closure. Browser execution is part of the workspace Playwright run.
