# Mobile layouts and touch interaction

The shared component CSS in `@umstack/core` is consumed by the framework
adapters and Web Components. Responsive presentation does not change controlled
values, form submission, keyboard navigation, component props, or the adapters'
existing component coverage. See [the parity notes](../heroui-parity.md) for
behavior that is specific to an adapter.

## Available width

Place components in containers that can shrink. A flex or grid child with the
default automatic minimum size can still force its entire page to overflow,
even when the component itself supports narrow widths.

```css
.form-fields {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
  gap: 1rem;
  min-inline-size: 0;
}

.form-fields > * {
  min-inline-size: 0;
}
```

Use the component's existing full-width option when an action or field should
fill its container. Let explanatory text and long action labels wrap. Supply
accessible names for icon-only controls; a tooltip is supplementary information
and should not be the only label or the only place an essential action is
explained.

## Dense content and overlays

- Tables retain their row and column relationships. Their scroll containers
  keep wide content locally scrollable instead of making the page wider.
- Horizontal navigation and other dense collections may scroll locally. Do
  not hide individual actions merely because the viewport is narrow.
- Dialogs and drawers use available viewport dimensions; long content and
  action areas must stay reachable by scrolling. Keep a visible close or cancel
  action when the dialog's dismissal contract requires an explicit choice.
- Anchored popups are constrained by available viewport space. Positioning and
  top-layer support still depend on the browser and adapter implementation.
- Calendar month groups can wrap. Consumers should avoid giving a parent a
  fixed minimum width that prevents the month layout from fitting.

## Touch and text entry

Shared styles adapt compact interactive targets for coarse pointing devices.
Text-entry controls retain readable type sizes on touch devices, and sliders
preserve scrolling along the axis perpendicular to dragging. Keep browser zoom
enabled; do not add `user-scalable=no` to the viewport declaration.

The playground uses an inline expandable component navigator on narrow screens.
Its Components button opens the searchable navigation, Escape closes it and
returns focus, and choosing a component closes it and focuses the content.
Code examples and prop tables have separate keyboard-focusable scroll areas.
The Button preview includes a constrained-width example with a long action
label.

## Verification boundary

Source CSS contracts, builds, and typechecks validate the shared style and
adapter contracts. They do not prove browser layout, touch dragging, on-screen
keyboard behavior, safe-area handling, or native popup positioning. The mobile
changes require browser verification at narrow portrait widths and short
landscape heights, with coarse pointers, long translated labels, increased text
size, and RTL content. Browser automation is run only when explicitly requested.
