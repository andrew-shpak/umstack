# CheckboxGroup

Available from `@umstack/remix/checkbox-group` and `@umstack/web/checkbox-group`, and from each package's main export. Import `@umstack/web` to register the custom elements. The shared styles are available at `@umstack/core/css/checkbox-group`.

## Remix

```tsx
import type { Handle } from '@remix-run/component'
import { Checkbox, CheckboxGroup } from '@umstack/remix'

export function Destinations(handle: Handle) {
  let cities = ['kyiv']
  return () => (
    <CheckboxGroup name="cities" label="Destinations" value={cities}
      required description="Choose at least one destination"
      onValueChange={next => { cities = next; handle.update() }}>
      <Checkbox value="kyiv">Kyiv</Checkbox>
      <Checkbox value="lviv">Lviv</Checkbox>
      <Checkbox value="odesa" disabled>Odesa</Checkbox>
    </CheckboxGroup>
  )
}
```

Use `defaultValue` for uncontrolled selection. Controlled `value` only changes when the parent supplies new props. Children can contain custom label markup and override group `color`, `size`, `radius`, `lineThrough`, and `disableAnimation` through their existing `setup` props.

## Web Components

```html
<um-checkbox-group name="cities" label="Destinations"
  default-value='["kyiv"]' orientation="horizontal" required>
  <um-checkbox value="kyiv">Kyiv</um-checkbox>
  <um-checkbox value="lviv">Lviv</um-checkbox>
  <um-checkbox value="odesa" disabled>Odesa</um-checkbox>
</um-checkbox-group>
```

`value` and `default-value` attributes are JSON arrays of strings. The `.value` and `.defaultValue` properties accept arrays; reading `.value` returns a copy. Assigning `.value` changes the current selection without changing reset defaults or emitting a change event. Listen to the group's `um-change` event for `event.detail.value`; a user toggle produces one group event. Child `um-change` events are replaced by this group event when grouped.

## Validation and forms

Selected checkboxes submit repeated values under `name`, accessible through `new FormData(form).getAll(name)`. Native form reset restores the initial `defaultValue` and hides validation errors; a cancelled reset leaves selection intact. Controlled Remix groups restore their current controlled value.

`required` means at least one selection. A child with its own `required` remains independently required. `validate(values)` can return an error string; `errorMessage` (`error-message`) customizes the displayed message. `validationState="invalid"` (`validation-state="invalid"`) displays an externally supplied error immediately.

Native validation blocks submission and displays the group error after a validation attempt. `validationBehavior="aria"` (`validation-behavior="aria"`) displays errors immediately without native blocking. This option inherits from the enclosing Form. Readonly groups remain focusable and submit their values, but cannot change or block native submission. Disabled groups disable all descendants; individually disabled children stay disabled when the group is enabled again.

Use `label` for a visible legend or `aria-label` for an accessible name without a legend. Description and error text are associated with the group and its native inputs. Space toggles focused checkboxes; Tab moves between enabled options.
