# Share the native dialog lifecycle across adapters

Date 2026-11-21

The adapter review focused on Modal, Drawer, AlertDialog, and the six recently added application component families. React, Angular, Vue, Svelte, and Solid now use the existing core `DialogController` in the same three dialog families as Web and Remix. Each binding keeps its framework's visibility ownership and existing callback and dismissal defaults. The [dialog API](../components/dialogs.md) documents those differences, including native Modal refs in React and Solid and the model-generated Angular `openChange` output.

A native `close()` clears the open flag immediately and queues its close event. The shared controller now waits for that event before reopening after an owner update, preserving the original action value and close notification. It also respects a native cancel event already prevented by a consumer. Browser checks exposed native dialog position defaults that pinned right Drawers and unconfigured AlertDialogs to the left. The shared styles reset Drawer insets and center AlertDialog when placement is omitted.

The Chromium regression run exposed an anchored Popover that shrank to the trigger's width and covered the trigger when trying the fallback position. Popover now uses a single logical side for centered placement. This leaves room on the cross axis and lets users click the same trigger again. The browser test checks both the rendered geometry and the second click. [CSS Anchor Positioning](https://drafts.csswg.org/css-anchor-position-1/#position-area)

The playground reuses its lazy adapter selector and disposes replaced or abandoned framework roots. The Web and Remix demos remain directly available. Adapter decisions record the applicable release changes, including Remix 1.3 input replay, React 19.3 hydration effect replay, and Web Components state-preserving moves.

Svelte is the available compatible dependency update. Its peer minimum, test dependency, playground runtime, and lockfile now use 5.59.1. The custom renderers introduced in 5.59.0 and the hydration type correction in 5.59.1 require no change to the DOM renderer. pnpm recorded an exact release-age exception for 5.59.1. Solid remains on the current 1.x release because Solid 2 changes the renderer and component lifecycle APIs. [Svelte 5.59.0](https://github.com/sveltejs/svelte/releases/tag/svelte%405.59.0) [Svelte 5.59.1](https://github.com/sveltejs/svelte/releases/tag/svelte%405.59.1) [Solid 2 migration](https://github.com/solidjs/solid/blob/main/documentation/solid-2.0/MIGRATION.md)

## Verification

An isolated worktree with just the task changes passed the strict frozen install, peer check, audit, workspace build, typecheck, and all 1,560 unit tests. The build verified 885 package entry points and declaration files. All 359 Chromium workflows passed with `pnpm test:e2e --workers=4 --retries=0 --reporter=line --trace=retain-on-failure`. These cover native form validation, dialog positioning and focus, dismissal, adapter teardown, IME composition, and clipboard behavior. Browser verification was limited to Chromium.
