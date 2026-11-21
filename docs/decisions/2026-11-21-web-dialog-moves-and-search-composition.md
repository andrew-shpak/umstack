# Web dialog moves and SearchInput composition

Date: 2026-11-21

## Decision

Opt Web Modal, Drawer, and AlertDialog into the custom element
`connectedMoveCallback` lifecycle. A caller using `Element.moveBefore()` within
the same connected tree keeps the native dialog, its controller, and the original
opener active throughout the move. Removing the host still releases listeners
and observers through `disconnectedCallback`.

The HTML Standard calls the disconnect and connect callbacks by default during
a state-preserving move. For these dialogs, disconnect cleanup closes the native
dialog and reconnect opens it again. An empty move callback explicitly opts into
keeping the current top-layer entry, field focus and selection, and opener.
Custom elements inside the dialog keep their own lifecycle behavior.
[HTML Standard](https://html.spec.whatwg.org/multipage/custom-elements.html#preserving-custom-element-state-when-moved)
[Chrome 133 release notes](https://developer.chrome.com/blog/movebefore-api)

Web SearchInput still reports interim `um-value-change` values during input
method composition. Starting composition cancels an older pending query, and
completing composition schedules the committed text. A synchronous owner value
replacement during `um-value-change` suppresses the superseded query. Enter
outside composition continues to flush the current query and preserve native
form behavior. The Web host retains its existing attribute and property API.
[W3C input event order during composition](https://www.w3.org/TR/input-events-2/#events-composition)

## Verification

- Web unit tests cover composition timing, Enter while composing, and synchronous
  owner replacement. All 706 Web unit tests passed along with Web typechecking.
- The Chromium suite covers native top-layer state, focus and selection across
  a move, closing through the existing action, and restoring the original opener
  for all three overlays. Its IME case uses Chromium's Input DevTools domain to
  start composition and commit text through the browser.
