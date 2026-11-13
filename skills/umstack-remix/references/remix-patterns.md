# Remix 3 composition

This example follows the public `ButtonSetup`, `InputSetup`, and render-props interfaces. Adapt the form behavior to the application; it does not send a request or provide a server action.

```tsx
import { on } from '@remix-run/component'
import type { Handle } from '@remix-run/component'
import { Button } from '@umstack/remix/button'
import { Input } from '@umstack/remix/input'
import '@umstack/core/css'

export function NameEditor(handle: Handle, _setup: {}) {
  let name = ''
  let savedName = ''

  return () => (
    <form
      mix={[on('submit', event => {
        event.preventDefault()
        savedName = name
        handle.update()
      })]}
    >
      <Input
        setup={{ type: 'text', labelPlacement: 'outside' }}
        name="displayName"
        label="Display name"
        value={name}
        onValueChange={value => {
          name = value
          handle.update()
        }}
      />
      <Button setup={{ type: 'submit', color: 'primary' }} disabled={!name.trim()}>
        Save
      </Button>
      <output aria-live="polite">{savedName}</output>
    </form>
  )
}
```

Keep a global CSS import in the application's shared entry rather than duplicating it across every component. Configure JSX for `@remix-run/component` using the host application's existing build setup.

## Native element lifecycle

When an interaction needs an element-specific API, bind it through a stable mixin:

```tsx
import { ref } from '@remix-run/component'

const keyboardBehavior = ref((element: HTMLDivElement, signal: AbortSignal) => {
  element.addEventListener('keydown', event => {
    if (event.key === 'Escape') element.blur()
  }, { signal })
})
```

Create the mixin during component setup and apply it with `mix={[keyboardBehavior]}` to the native element. Use normal control callbacks for value updates whenever they exist.
