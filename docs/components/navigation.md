# Accordion and Tabs

The contracts below apply to Web Components and Remix. Other framework adapters
have separate implementations; do not infer their feature support from these examples.

## Accordion

Both adapters retain native `details`/`summary` elements. Uncontrolled accordions
allow multiple expanded items by default; `selectionMode="single"` limits user
selection to one item. Web attributes use
kebab-case, for example `selection-mode="single"`.

Use stable `itemKey` values (`item-key` in Web) when controlling expansion or
changing the item list. Missing keys receive a stable generated fallback.

| Option | Contract |
| --- | --- |
| `selectedKeys` | Controlled expanded keys; a request does not override the owner's selection. |
| `defaultSelectedKeys` | Initial uncontrolled expanded keys, read once. |
| `disabledKeys` | Keys that cannot be toggled by the user, in addition to item-level `disabled`. |
| `disallowEmptySelection` | Prevents the user from collapsing the last open item; does not force an initially empty group open. |
| `onSelectionChange(keys)` | Remix callback for an expansion request. Web emits bubbling/composed `selection-change` with `{ keys: string[] }`. |

Web exposes these key lists as array/iterable properties and JSON-array attributes:

```html
<um-accordion selection-mode="single"
  default-selected-keys='["overview"]' disabled-keys='["unavailable"]'
  disallow-empty-selection>
  <um-accordion-item item-key="overview" title="Overview">Summary</um-accordion-item>
  <um-accordion-item item-key="details" title="Details">More information</um-accordion-item>
  <um-accordion-item item-key="unavailable" title="Unavailable">Hidden feature</um-accordion-item>
</um-accordion>
```

```js
const accordion = document.querySelector('um-accordion')
accordion.selectedKeys = ['overview']
accordion.addEventListener('selection-change', event => {
  if (event.target === accordion) accordion.selectedKeys = event.detail.keys
})
```

For Remix, pass `selectedKeys` and accept the requested keys in
`onSelectionChange`, then update the owner. Omit `selectedKeys` for uncontrolled
state. Existing `AccordionItem.open`, `defaultOpen`, and `onOpenChange` remain
available for item-owned state. Use group key ownership when coordinating the
whole accordion instead of combining competing owners.

Up/Down and Home/End move among enabled summaries. Nested accordions keep their
own selection and navigation. Changing expansion preserves authored content,
including entered values and event listeners.

## Tabs

`selectedKey` controls the selected tab; `defaultSelectedKey` sets the initial
uncontrolled selection. Web uses `selected-key` and `default-selected-key`.
Web emits `selection-change` with `{ key }`; Remix calls `onSelectionChange(key)`.
Owners may accept or reject a controlled request.

`keyboardActivation` (`keyboard-activation` in Web) accepts `automatic` (default)
or `manual`. Automatic mode selects the destination while arrowing. Manual mode
moves focus without changing the panel; Enter or Space activates the focused tab.
Manual activation is useful when selecting a panel performs expensive work.

```html
<um-tabs keyboard-activation="manual" default-selected-key="summary">
  <um-tab-list aria-label="Report sections">
    <um-tab tab-id="summary">Summary</um-tab>
    <um-tab tab-id="details">Details</um-tab>
  </um-tab-list>
  <um-tab-panel tab-id="summary">Report overview</um-tab-panel>
  <um-tab-panel tab-id="details">Detailed report</um-tab-panel>
</um-tabs>
```

In Remix, compose `Tabs`, `TabList`, `Tab`, and `TabPanel`. `Tab` and `TabPanel`
share an `id` key; `TabList` accepts `ariaLabel` and `vertical`.

Horizontal arrows follow computed writing direction; a vertical list uses
Up/Down regardless of direction. Home/End move to the first/last enabled tab.
Disabled items are skipped. Modifier shortcuts and canceled keyboard events do
not change selection. Dynamic removal or disabling recovers focus within the
owning group without taking focus from outside it. Inactive panels remain mounted
and hidden, preserving draft inputs. Nested tab groups navigate independently. Tab and panel DOM IDs are scoped to the
owning root, so different groups can reuse the same public keys. Treat those DOM
IDs as internal; use `tab-id`/`id` keys for component identity.

## Reference and verification boundary

Behavioral references are the local HeroUI Accordion/Tabs implementations and
tests at revision `4308b031c`, plus current [Accordion documentation](https://heroui.com/en/docs/react/components/accordion)
and [Tabs documentation](https://heroui.com/en/docs/react/components/tabs).
HeroUI's current compound API differs from that local reference. Umstack retains
its native elements and public names rather than copying either API wholesale.

Focused jsdom regressions verify state ownership, callbacks, disabled keys,
keyboard events, dynamic children, and cleanup. They do not establish browser
layout, native accessibility-tree announcements, or real keyboard defaults.
