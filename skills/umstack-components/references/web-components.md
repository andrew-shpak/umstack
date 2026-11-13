# Consume Web Components

## Register in browser code

Install `@umstack/web` and import its root entry once in a browser entrypoint:

```ts
import '@umstack/web'
```

The root entry loads shared CSS and registers the custom elements. Do not also manually register the same classes. Keep the import out of server execution paths because the component classes and registration need browser globals.

For a selective registration, inspect the package export and import the class explicitly:

```ts
import '@umstack/core/css/theme'
import { UmButton } from '@umstack/web/button'

if (!customElements.get('um-button')) {
  customElements.define('um-button', UmButton)
}
```

Component subpath imports load their component styles but do not register the element or supply the complete shared theme. Register every required subcomponent when choosing selective registration.

## Attributes and events

```html
<um-input id="display-name" name="displayName" label="Display name" required></um-input>
<um-button type="submit" color="primary">Save</um-button>
```

Use documented custom events instead of guessing framework callbacks:

```ts
const field = document.querySelector('#display-name')
field?.addEventListener('um-value-change', event => {
  const { value } = (event as CustomEvent<{ value: string }>).detail
  console.log(value)
})
```

`um-input` emits `um-value-change` with `detail.value`; other controls have their own payloads. Verify each control's source or declarations. For form submission, use a real enclosing form and inspect the native input's submitted name/value behavior.

Many boolean attributes use presence semantics: omit `disabled` for enabled controls instead of writing `disabled="false"`. Some attributes explicitly parse string values, so inspect the specific control rather than applying one conversion rule to every attribute.

Retain and dispose event listeners according to the host application's lifecycle. Preserve component-owned light DOM and use documented content composition rather than mutating generated internal elements.
