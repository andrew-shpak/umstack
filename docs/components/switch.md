# Switch

All seven adapters render a native `input[type=checkbox][role=switch]` inside a
label. Shared styling comes from `@umstack/core/css/switch`. Use Switch for an
on/off setting; use Checkbox for selecting items in a collection.

## Native form and accessibility contract

- Give the switch visible label content or an accessible name. Helper IDs belong
  on the input through `aria-describedby` (React, Solid, Remix, Web) or
  `ariaDescribedby` (Angular, Vue, Svelte).
- A named, enabled, checked switch submits `value`, or `on` when omitted.
  Unchecked and disabled switches do not contribute a form entry.
- Read-only switches remain focusable, block activation, and retain normal
  checked-value submission. They are exempt from `required` validation.
  A switch that is both read-only and disabled does not submit.
- Native reset restores initial uncontrolled defaults. Canceling the form's
  `reset` event prevents that reset. Changing an initial-default prop after
  mounting does not reset an edited framework switch.
- Changes to appearance or helper text preserve the native input and its state.
  Listeners installed for reset are removed on disposal.

## Adapter ownership

| Adapter | Current value and notification | Reset behavior |
| --- | --- | --- |
| React | `checked` / native `onChange`, or `defaultChecked` | Controlled values stay owned by the parent; uncontrolled values restore the initial default. |
| Solid | `checked` / native `onChange` (including tuple handlers), or `defaultChecked` | Controlled values stay owned by the parent; uncontrolled values restore the initial default. |
| Vue | `v-model` (`modelValue` / `update:modelValue`), or `defaultChecked` | Uncontrolled defaults reset silently; controlled models retain the owner's current value. |
| Svelte | `bind:checked`, optional `onValueChange`, or `defaultChecked` | Reset updates the binding to the initial default without calling `onValueChange`. |
| Angular | `[(checked)]` model or `defaultChecked` | Reset writes the initial effective value to the model. A changed model emits one generated `checkedChange`. |
| Remix | `checked` / `onValueChange`, or `defaultChecked` | Controlled values retain the owner value; uncontrolled defaults reset without a change callback. |
| Web | `checked` property / `um-change` with `{ checked }`; `checked` attribute sets the reset default | Native reset restores the current attribute default without `um-change`. |

Angular's initial effective value is the initial `checked` input when supplied,
otherwise `defaultChecked`, otherwise false. Applying a true default initializes
the boolean model and can emit its generated change output. There is no separate
manual `checkedChange` emitter. Angular Forms `ControlValueAccessor` and Signal
Forms integration are not provided by this component.

React and Solid preserve native change-event semantics: inside `onChange`, the
input and `FormData` expose the requested checked state. They restore a rejected
controlled value after the handler returns. Vue and Remix restore the accepted
controlled state before their value-request notification. Svelte and Angular
update their mutable bindings/models before notifying. Do not assume these
framework-specific callbacks have interchangeable ownership semantics.

## Examples

```tsx
// React or Solid: the owner accepts requests by updating its checked state.
<Switch name="notifications" defaultChecked aria-describedby="notify-help">
  Email notifications
</Switch>
```

```html
<!-- Angular -->
<um-switch name="notifications" [(checked)]="notifications"
  ariaDescribedby="notify-help">Email notifications</um-switch>

<!-- Vue -->
<Switch v-model="notifications" name="notifications"
  ariaDescribedby="notify-help">Email notifications</Switch>

<!-- Svelte -->
<Switch bind:checked={notifications} name="notifications"
  ariaDescribedby="notify-help">Email notifications</Switch>

<!-- Web Components -->
<um-switch name="notifications" checked aria-describedby="notify-help">
  Email notifications
</um-switch>
```

```tsx
// Remix uses its own component runtime, not React.
<Switch name="notifications" defaultChecked aria-describedby="notify-help">
  Email notifications
</Switch>
```

The Switch playground includes a live Web form showing editable, read-only,
and disabled values with submit/reset controls. Its Web demonstration does not
establish framework rendering coverage. Package runtime tests separately mount
the adapters. jsdom evidence does not establish browser layout, assistive
technology behavior, or keyboard behavior in actual browsers.
