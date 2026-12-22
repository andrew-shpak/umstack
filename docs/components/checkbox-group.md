# CheckboxGroup

Available from `@umstack/remix/checkbox-group`, `@umstack/web/checkbox-group`, `@umstack/react`, `@umstack/vue/checkbox-group`, `@umstack/svelte/checkbox-group`, and `@umstack/solid/checkbox-group`, and from each package's main export. Import `@umstack/web` to register the custom elements. The shared styles are available at `@umstack/core/css/checkbox-group`. Vue/Svelte/Solid also export `CheckboxGroupProps` and `CheckboxProps` from their component subpaths and main exports.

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

Selected checkboxes submit repeated values under `name`, accessible through `new FormData(form).getAll(name)`. Native form reset restores the initial `defaultValue` and hides validation errors; a cancelled reset leaves selection intact. Controlled Remix/Vue/Svelte/Solid groups restore their current controlled value without emitting user-change callbacks.

`required` means at least one selection. A child with its own `required` remains independently required. `validate(values)` can return an error string; `errorMessage` (`error-message`) customizes the displayed message. `validationState="invalid"` (`validation-state="invalid"`) displays an externally supplied error immediately.

Native validation blocks submission and displays the group error after a validation attempt. `validationBehavior="aria"` (`validation-behavior="aria"`) displays errors immediately without native blocking. This option inherits from the enclosing Form. Readonly groups remain focusable and submit their values, but cannot change or block native submission. Disabled groups disable all descendants; individually disabled children stay disabled when the group is enabled again.

Use `label` for a visible legend or `aria-label` for an accessible name without a legend. Description and error text are associated with the group and its native inputs. Space toggles focused checkboxes; Tab moves between enabled options.

## Vue

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Checkbox, CheckboxGroup, Form } from '@umstack/vue'
const destinations = ref(['kyiv'])
</script>

<template>
  <Form @submit.prevent>
    <CheckboxGroup v-model:value="destinations" name="destinations" label="Destinations"
      required description="Choose a destination" orientation="horizontal" color="success">
      <Checkbox value="kyiv"><strong>Kyiv</strong></Checkbox>
      <Checkbox value="lviv">Lviv</Checkbox>
      <Checkbox value="odesa" disabled>Odesa</Checkbox>
    </CheckboxGroup>
    <button type="submit">Save</button>
  </Form>
</template>
```

Omit `value` and use `:default-value` for uncontrolled selection. To accept or reject changes explicitly, use `:value` with `@value-change`; a declined change is restored in the native input. `v-model:value` uses `update:value`. One interaction emits one `value-change` notification and one model-update event.

## Svelte

```svelte
<script lang="ts">
  import { Checkbox, CheckboxGroup, Form } from '@umstack/svelte'
  let destinations = $state(['kyiv'])
</script>

<Form onsubmit={event => event.preventDefault()}>
  <CheckboxGroup value={destinations} onValueChange={next => { destinations = next }}
    name="destinations" label="Destinations" required description="Choose a destination"
    orientation="horizontal" color="success">
    <Checkbox value="kyiv"><strong>Kyiv</strong></Checkbox>
    <Checkbox value="lviv">Lviv</Checkbox>
    <Checkbox value="odesa" disabled>Odesa</Checkbox>
  </CheckboxGroup>
  <button type="submit">Save</button>
</Form>
```

Omit `value` and optionally supply `defaultValue` for uncontrolled selection. Controlled groups use `value` and `onValueChange` so the parent can decline a request. Callbacks and child snippets use current props.

## Solid

```tsx
import { createSignal } from 'solid-js'
import { Checkbox } from '@umstack/solid/checkbox'
import { CheckboxGroup } from '@umstack/solid/checkbox-group'

export function Destinations() {
  const [value, setValue] = createSignal(['kyiv'])
  return <CheckboxGroup name="cities" label="Destinations" value={value()} onValueChange={setValue}
    required description="Choose a destination" color="success" radius="full">
    <Checkbox value="kyiv">Kyiv</Checkbox>
    <Checkbox value="lviv" radius="none">Lviv</Checkbox>
    <Checkbox value="kharkiv" disabled>Kharkiv</Checkbox>
  </CheckboxGroup>
}
```

Omit `value` and use `defaultValue` for an uncontrolled group. Wrapped and dynamic children use the nearest group context. The group accepts native fieldset attributes and `ref`; an individual Checkbox's `ref` receives its native input.

Standalone Solid Checkbox supports controlled `checked`/`onValueChange` or uncontrolled `defaultChecked`. Rejected controlled toggles and native resets restore the accepted prop value. Its existing native `onChange` receives the requested checked state before the component restores or commits selection; `onValueChange(checked)` receives the requested boolean after native synchronization. `onClick` can cancel activation, and handlers support Solid's [function and bound-data forms](https://docs.solidjs.com/concepts/components/event-handlers). `icon` accepts custom JSX content. Native input attributes, including external helper associations, pass through.

## Vue/Svelte/Solid composition and individual checkboxes

- Group selection, name, disabled/readonly state, validation, and helper associations flow through framework context, including wrapped and dynamically inserted children. Nested groups own their own inputs and helper IDs.
- `color`, `size`, `radius`, `lineThrough`, and `disableAnimation` inherit from the group. Child props override appearance; explicit `false` disables inherited boolean appearance options. Individually disabled/readonly children stay protected when group settings change.
- Changing group props preserves native inputs and focus. A selected value remains in group state if its child is removed, but only mounted, enabled inputs submit data. Reinserting the child restores its selection.
- Native validity is synchronized across registered children before an uncontrolled change callback runs. This supports immediate `form.checkValidity()` calls inside the callback. Controlled native validity continues to reflect the current owner value until new props arrive.
- The group inherits native/ARIA validation from the nearest enclosing Form and observes changes to its `novalidate` attribute. An explicit group `validationBehavior` overrides that inherited mode.
- Standalone Vue Checkbox supports `v-model`, `defaultChecked`, and `@value-change`. Its controlled model is restored if the owner declines a toggle or a native form reset occurs.
- Standalone Svelte Checkbox supports `bind:checked`, `defaultChecked`, and `onValueChange`. An undefined binding initializes from the default. Native reset restores the initial default in both the input and its binding, following [Svelte's native checkbox binding semantics](https://svelte.dev/docs/svelte/bind#input-bind:checked).
- Standalone uncontrolled defaults are read once. Readonly activation is cancelled rather than relying on the native checkbox `readonly` attribute. `indeterminate` remains reactive and is restored after a user toggle. Vue's `icon` slot and Svelte's `icon` snippet remain available.

Angular CheckboxGroup root-barrel export remains pending.
