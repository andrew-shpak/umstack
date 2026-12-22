# Autocomplete and MultiAutocomplete

The Web and Remix components share keyed selection, filtering, active-suggestion navigation, validation, native form values, and popup lifecycle behavior. Import them from each package's main export or the `/autocomplete` and `/multi-autocomplete` subpaths. `MultiAutocomplete` is also exported from `@umstack/react`, `@umstack/svelte`, and `@umstack/solid` (with Vue and Angular root-barrel exports pending). Both use `@umstack/core/css/autocomplete`. Import `@umstack/web` to register the custom elements.

MultiAutocomplete is the multiple-selection entry point, with removable tags. The local HeroUI checkout contains the older single-selection implementation; [current HeroUI documentation](https://heroui.com/en/docs/react/components/autocomplete) presents multiple selection as an Autocomplete mode. This library keeps its existing editable combobox layout and shares behavior across its two entry points.

## Remix

```tsx
import type { Handle } from '@remix-run/component'
import { Autocomplete, MultiAutocomplete } from '@umstack/remix'

const cities = [
  { value: 'kyiv', label: 'Kyiv', section: 'Ukraine' },
  { value: 'lviv', label: 'Lviv', section: 'Ukraine' },
  { value: 'paris', label: 'Paris', section: 'France' },
]

export function Destinations(handle: Handle) {
  let selected = ['kyiv']
  return () => (
    <form>
      <Autocomplete label="Home city" name="home" items={cities} />
      <MultiAutocomplete label="Destinations" name="destinations" items={cities}
        value={selected} required setup={{ variant: 'bordered', clearable: true }}
        onSelectionChange={keys => { selected = keys; handle.update() }} />
      <button type="submit">Save</button>
      <button type="reset">Reset</button>
    </form>
  )
}
```

Single selection uses string `value`/`defaultValue` and `onSelectionChange(value, label)`. Multiple selection uses string arrays and `onSelectionChange(keys)`. Controlled values change only when the parent supplies the accepted value. `inputValue`/`defaultInputValue` and `onInputChange` control search text independently. `open`/`defaultOpen` and `onOpenChange` control popup visibility. Uncontrolled defaults initialize state and determine reset values.

Both components accept `startContent`, `endContent`, `selectorIcon`, `clearIcon`, `renderItem(item, selected)`, `renderTag(item)`, `class`, and `mix`. Appearance options (`variant`, `color`, `size`, `radius`, `labelPlacement`, `clearable`) belong in `setup`. Keep option content noninteractive; each option's accessible name comes from its label.

## Web Components

```html
<um-autocomplete label="Home city" name="home" default-value="kyiv"
  items='[{"value":"kyiv","label":"Kyiv"},{"value":"lviv","label":"Lviv"}]'>
</um-autocomplete>

<um-multi-autocomplete label="Destinations" name="destinations"
  default-value='["kyiv"]' required clearable
  items='[{"value":"kyiv","label":"Kyiv"},{"value":"lviv","label":"Lviv"}]'>
</um-multi-autocomplete>
```

`.value` reads or assigns a string for Autocomplete and an array for MultiAutocomplete. Both expose `.selectedKeys`, `.items`, `.inputValue`, `.open`, and `.filter`. Assignment changes current state without emitting user-change events. The `value`, `selected-keys`, `input-value`, and `open` attributes also set current state; user changes do not rewrite those attributes. Selection reset uses `default-value`/`default-selected-keys`, falling back to initial selection; use `default-input-value` for reset search text.

Listen for `um-selection-change`: single selection reports `{ value, label }`, and multiple selection reports `{ selectedKeys }`. Typing into a selected single field clears selection and sends a selection change as well as `um-input-change` (`{ value }`). Selection, clearing, and tag removal notify once per change. `um-open-change` reports `{ open }`. Public array getters return copies.

Assign `.renderItem = (item, selected) => nodeOrText` and `.renderTag = item => nodeOrText` for custom content. Children with `slot="start"`, `slot="selector-icon"`, or `slot="clear-icon"` customize those positions; other children become end content. Attribute updates preserve the native input, focus, query, and live selection. Reconnecting preserves selection and removes old listeners; an uncontrolled popup closes when detached.

## Options, filtering, and async results

Each item has a unique string `value`, a `label`, and optional `description`, `textValue`, `section`, and `disabled`. `textValue` overrides searchable text; `section` groups options under an accessible name. `disabledKeys` (`disabled-keys`, JSON array) disables matching options and locks selected tags. Clearing removes enabled selections while retaining locked values.

Default filtering ignores case and accents, with locale-aware casing through `locale`. Supply `filter(text, query)` for custom matching or `filter={false}` (`filter="false"`) when the owner supplies already-filtered results. `loading` announces pending results; `loadingContent` and `emptyContent` customize messages. The owner handles fetching and cancels or ignores stale responses before assigning `items`. Selected item labels remain available when result pages change, and metadata is refreshed when an item returns. Programmatic keys may initialize selection before async items arrive.

`menuTrigger` (`menu-trigger`) accepts `focus` (default), `input`, or `manual`. The selector and arrow keys can open suggestions in every mode. Typing filters the current list; opening a committed single selection displays all choices.

## Large lists

`virtualized` defaults to true above 50 items and can be explicitly enabled or disabled. `itemHeight` (`item-height`, default 40px, minimum 24px) is the fixed height of each option and section heading; increase it for multiline content. `maxListboxHeight` (`max-listbox-height`, default 256px) bounds the popup. Virtualization renders visible rows with overscan, maintains full-list option positions/counts, and scrolls keyboard navigation to its target. Nonvirtualized lists retain natural row height. The playground demonstrates 1,000 options and validates selecting the final item in Chromium.

## Forms and validation

Autocomplete submits the selected **key**, rather than its display label. MultiAutocomplete submits repeated keys under `name`, accessible through `FormData.getAll(name)`. Search text has no form name. `allowsCustomValue` (`allows-custom-value`) allows free text for single selection and submits that text instead. Multiple-selection search text remains uncommitted until an option is chosen.

Uncontrolled fields synchronize native values and validity before selection and input callbacks. A callback can read `FormData` or call `form.requestSubmit()` immediately; choosing a required option submits the new key, and clearing the last required selection blocks submission. Controlled fields continue to serialize the accepted owner value until updated props arrive. The Web and Remix auto-save playground examples demonstrate submission directly from a selection callback.

`required` requires a selection. An unmatched single-selection query is invalid unless custom values are allowed. `errorMessage` participates in native validation. Native validation blocks submission, shows the associated error, and focuses the input. `validationBehavior="aria"` displays errors without blocking; Web fields inherit from `um-form` and Remix fields from a native form with `noValidate`. Reset restores defaults without change notifications and respects canceled resets. Readonly fields serialize their values and prevent edits; disabled fields are omitted from FormData.

## Keyboard and accessibility

DOM focus remains on the input while `aria-activedescendant` identifies the active suggestion, following the [WAI combobox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/). Up/Down skip disabled suggestions; Home/End reach the list boundaries while open. Enter accepts the active option, except during IME composition. Escape closes suggestions without changing the value, and Tab retains native focus traversal. The named selector is keyboard accessible; outside pointer interaction dismisses the native popup.

For multiple selection, Left Arrow from an empty input focuses the final removable tag (Right Arrow in RTL). Tag arrows move between removable tags and the input. Delete/Backspace removes the focused tag; Backspace in an empty input removes the last removable selection. Buttons provide explicit accessible removal labels. Selecting an option or removing a tag preserves or restores the appropriate input/tag focus.

Other framework adapters retain their previous behavior and still require migration. Scroll-indicator customization and richer overlay placement remain on the parity backlog.
