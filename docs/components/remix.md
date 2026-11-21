# Remix 1.3 integration

`@umstack/remix` requires `@remix-run/component ^1.3.0`. It uses Remix 3's component runtime, independently of React and React Router. Install the individual package, configure JSX with `jsxImportSource: '@remix-run/component'`, and import `@umstack/core/css` at the application entry.

## Component lifecycle

Remix passes one `Handle<Props>` to a component and calls its returned render function without arguments. Read changing values from `handle.props` inside that function. Context providers use `Handle<Props, ContextValue>`; the first type parameter describes props.

```tsx
import type { Handle } from '@remix-run/component'
import { Button } from '@umstack/remix/button'

function SaveAction(handle: Handle<{ busy: boolean; label: string }>) {
  return () => (
    <Button setup={{ type: 'submit', color: 'primary' }} loading={handle.props.busy}>
      {handle.props.label}
    </Button>
  )
}
```

Umstack retains `setup={...}` as its construction-time configuration. Components read it from `handle.props.setup` once; ordinary props and callbacks remain reactive. Changing setup does not recreate a component. Read the specific public setup and props interfaces before choosing which values to update.

Keep state in the component closure, call `handle.update()` when it changes, and use `handle.queueTask()` for post-render DOM work. Capture `handle.signal` during setup for component-lifetime cleanup. `ref()` provides a separate element-lifetime signal. Custom behavior-only mixins can use `createMixin(setup, { ssr: false })`; mixins that contribute attributes or styles must still render on the server.

## Links and forms

`Link` and `NavLink` accept `prefetch="intent"` or `prefetch="viewport"`. Prefetching is opt-in and omitted for disabled links, external `Link` destinations, and `documentNavigation` links. Both components accept caller mixins. `NavLink` continues to use explicit `active` ownership.

`Link`, `NavLink`, and `Form` share these reactive navigation props:

| Prop | Meaning |
| --- | --- |
| `frameTarget` | Named frame to update; omitted uses the top frame. |
| `frameSrc` | Alternate same-origin content URL for a named frame. |
| `history` | `push` or `replace`. |
| `resetScroll` / `resetFocus` | `after-transition` or `manual`. |
| `documentNavigation` | Bypass interception and use native document navigation. |

These map directly to Remix's `data-rmx-*` attributes. Frame interception and prefetching require the host application's Remix `run()` initialization. The adapter does not start a router. Without it, anchors and forms retain native behavior.

```tsx
<NavLink href="/courses" prefetch="intent" active>Courses</NavLink>
<Form action="/profile" method="post" frameTarget="profile" resetFocus="manual">
  <input name="displayName" required />
  <Button setup={{ type: 'submit' }} name="intent" value="save">Save</Button>
</Form>
```

`Form` forwards native `action`, `method`, `encType`, `target`, `name`, and `autoComplete`. Native constraint validation, reset behavior, submitter values, and `mix={on('submit', handler)}` are preserved. A native `target` selects a browsing context; `frameTarget` selects a Remix frame.

For imperative submissions without a history change, use the upstream frame API in an application handler: `handle.frames.get('profile')?.reload({ src: '/profile', method: 'post', body: new FormData(form) })`. An application owns its endpoint, pending state, errors, and cancellation.

## Runtime 1.3 behavior

Link, NavLink, and Form forward `mix`, so an application can attach `on('rmx:navigation', handler)` to show pending UI for the navigation they start. Viewport prefetch waits until scrolling has paused for 150 ms and pauses while the page is hidden.

During hydration, the runtime replays text, checkbox, and radio edits made before hydration as untrusted `input`/`change` events. `onValueChange`/`onChange` callbacks may therefore run once at hydration, including for values the browser restored into a form. Server-rendered `Select` markup now marks the selected `<option>`.

SearchInput preserves text and selection already present in the browser while it attaches its controller. The replay then goes through its regular value and debounced search callbacks. Controlled owners still decide whether to accept the replayed value.

## Server rendering and CSP

Render through `@remix-run/component/server` and pass the request's nonce using `renderToString(node, { nonce })` or `renderToStream(node, { nonce, signal: request.signal })`. The runtime applies this to its generated styles, import maps, and preloads. Propagate the nonce into nested renderers and use the same value in the response's CSP header. The application generates a fresh nonce per response; the component library does not create or weaken a policy.

Boolean ARIA attributes now serialize consistently between the server and browser. Keep boolean props as booleans rather than encoding presence-only ARIA attributes. Static CSS imports remain the application's responsibility.

Sources: [component API](https://github.com/remix-run/remix/blob/main/packages/component/docs/components.md), [release notes](https://github.com/remix-run/remix/blob/main/packages/component/CHANGELOG.md), [frame navigation](https://github.com/remix-run/remix/blob/main/packages/component/docs/frames.md).

## Verification boundary

The regression suite mounts the actual runtime, tests current callbacks, setup ownership, form values, cleanup, and server-rendered accessibility/CSP output. Playground Link/Form previews show the native elements and navigation attributes; they deliberately keep interactions local and do not start frame networking. jsdom popover doubles explicitly model visible versus hidden state because jsdom 31 honors hidden-popover styles. Browser layout, top-layer behavior, network prefetch, and end-to-end frame navigation require separate browser verification.
