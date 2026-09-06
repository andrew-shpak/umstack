# Listbox and Menu

The Web Component and Remix implementations share keyed selection, focus management, and keyboard behavior. Import from each package's main export or the `/listbox` and `/menu` subpaths. The playground's **List** page demonstrates Listbox; **Menu** has action, radio, checkbox, and close-request examples.

## Remix

```tsx
import type { Handle } from '@remix-run/component'
import { Listbox, ListboxItem, ListboxSection } from '@umstack/remix'

export function FruitPicker(handle: Handle) {
  let selected = ['apple']
  return () => (
    <Listbox label="Fruit" selectionMode="multiple" selectedKeys={selected}
      onSelectionChange={keys => { selected = keys; handle.update() }}>
      <ListboxSection title="Available fruit">
        <ListboxItem key="apple" value="apple">Apple</ListboxItem>
        <ListboxItem key="banana" value="banana">Banana</ListboxItem>
        <ListboxItem key="cherry" value="cherry" disabled>Cherry</ListboxItem>
      </ListboxSection>
    </Listbox>
  )
}
```

Use `defaultSelectedKeys` for uncontrolled selection. `selectedKeys` is controlled: a gesture requests a change, and displayed selection waits for the parent to supply the new keys. The existing `Listbox` setup `selectionMode` also remains supported. Menu accepts the same selection props, plus `closeOnSelect` and `onClose`.

`value` is the public item identity; use a JSX `key` as well when rendering reorderable children. `textValue` supplies a concise typeahead label when children include descriptions, icons, or shortcuts. Collection and item `onAction(key)` callbacks run once for an enabled activation. Named sections, custom content, focus, and selection survive props updates and keyed child changes.

## Web Components

```html
<um-menu label="Sort order" selection-mode="single"
  default-selected-keys='["name"]' disallow-empty-selection close-on-select="false">
  <um-menu-item value="name">Name</um-menu-item>
  <um-menu-item value="date">Date</um-menu-item>
  <um-menu-item value="size" disabled>Size</um-menu-item>
</um-menu>
```

`selected-keys`, `default-selected-keys`, and `disabled-keys` attributes contain JSON arrays of strings. Corresponding properties are `selectedKeys`, `defaultSelectedKeys`, and `disabledKeys`; setters accept iterables and getters return copies. Programmatic selection assignments emit no user-change event. Subsequent user gestures update `.selectedKeys` normally; an event handler can assign a different selection when application logic requires it.

Events:

| Event | Detail | Trigger |
| --- | --- | --- |
| `um-selection-change` | `{ selectedKeys: string[] }` | A user gesture changes the selection |
| `um-action` | `{ key: string }` | Click, Enter, or Space activates an enabled item |
| `um-close` (Menu) | `{ reason: 'select' \| 'escape' \| 'tab' }` | Activation (unless `close-on-select="false"`), Escape, or Tab |

The overlay owner handles close requests and focus restoration. Menu itself does not own a trigger or popup. Tab leaves the collection; Escape and selection requests can restore focus to the owner's trigger. Lists default to action-only mode (`selection-mode="none"`); selection requires `single` or `multiple`. A child's `selected` attribute supplies its initial selection and can update it explicitly. Parent selection properties take precedence. Each collection supports `.focus()` to enter its current tab stop.

Sections use `title`, or `aria-label` without a visible title. Changes to section titles preserve the child nodes. Reconnecting a collection or adding/removing items retains live state without duplicate listeners. Detached item keys are omitted from the public selection; a default or controlled key can become selected when its item arrives later.

## Keyboard and accessibility

Each collection has one tab stop. Arrow keys move focus; Home/End reach the boundaries; typing a label prefix moves focus without selecting. Space/Enter activate. Horizontal navigation follows text direction. `loop="false"` stops at the boundaries. This separates focus from selection as described by the [WAI-ARIA Listbox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/).

Multiple selection supports Shift with arrows/Home/End, Shift-click/Space, and Control/Command+A. Range expansion can shrink again, and disabled values remain unchanged. `disallowEmptySelection` prevents clearing the last choice. Listbox navigation skips disabled options; disabled menu items remain keyboard-focusable but cannot activate, following the [WAI-ARIA Menu pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/). Menu selection uses `menuitemradio` or `menuitemcheckbox` with `aria-checked`; Listbox uses `option` with `aria-selected`.

Use a visible label or `aria-label` on the collection. Prefer noninteractive content inside options; the listbox pattern does not support nested interactive controls. Event delegation ignores embedded controls so it does not hijack their actions.

Remaining work includes virtualization, loading/empty-state rendering, richer item styling, overlay integration, and migration of Select/Table and the other framework adapters; Web/Remix Autocomplete now shares keyed selection with the separate combobox controller to the shared behavior.
