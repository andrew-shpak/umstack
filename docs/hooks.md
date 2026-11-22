# Media query hooks

Use these hooks when JavaScript behavior depends on a browser media query. For styling and CSS animations, use `@media` in the stylesheet.

- `useMediaQuery(query, fallback?)` tracks a query such as `(pointer: coarse)` or `(min-width: 48rem)`. The fallback defaults to `false` and is used during server rendering and when `matchMedia` is unavailable. React also tracks changes to the query argument. In the other adapters the query is fixed for each mounted instance.
- `useReducedMotion()` tracks `prefers-reduced-motion: reduce` and defaults to `true` before the browser preference is known. Start optional JavaScript animations only when it returns `false`.
- Framework bindings release their listeners on unmount. The core subscription returns its cleanup function for the caller to use.

## Web Components and vanilla JavaScript

```ts
import { createMediaQuery, reducedMotionQuery } from '@umstack/core'

export function mountMotionStatus(output: HTMLOutputElement) {
  return createMediaQuery(reducedMotionQuery, true).subscribe(reduced => {
    output.value = reduced ? 'Reduced motion' : 'Standard motion'
  })
}
```

`subscribe` reports the current match immediately and on changes. Call the returned function when removing the output. A custom element can run setup in `connectedCallback` and call the cleanup in `disconnectedCallback`. Use `getSnapshot()` for a one-time read.

## React

```tsx
import { useReducedMotion } from '@umstack/react'

export function MotionStatus() {
  const reduced = useReducedMotion()
  return <output>{reduced ? 'Reduced motion' : 'Standard motion'}</output>
}
```

## Remix

```tsx
import type { Handle } from '@remix-run/component'
import { useReducedMotion } from '@umstack/remix'

export function MotionStatus(handle: Handle) {
  const reduced = useReducedMotion(handle)
  return () => <output>{reduced() ? 'Reduced motion' : 'Standard motion'}</output>
}
```

Pass the handle as the first argument to `useMediaQuery(handle, query, fallback?)` as well. Call the hook in setup and read the returned accessor in the render closure.

## Solid

```tsx
import { useReducedMotion } from '@umstack/solid'

export function MotionStatus() {
  const reduced = useReducedMotion()
  return <output>{reduced() ? 'Reduced motion' : 'Standard motion'}</output>
}
```

## Vue

```vue
<script setup lang="ts">
import { useReducedMotion } from '@umstack/vue'

const reduced = useReducedMotion()
</script>

<template>
  <output>{{ reduced ? 'Reduced motion' : 'Standard motion' }}</output>
</template>
```

Read the ref as `reduced.value` from script code.

## Svelte

```svelte
<script lang="ts">
  import { useReducedMotion } from '@umstack/svelte'

  const reduced = useReducedMotion()
</script>

<output>{$reduced ? 'Reduced motion' : 'Standard motion'}</output>
```

## Angular

```ts
import { Component } from '@angular/core'
import { injectReducedMotion } from '@umstack/angular'

@Component({
  selector: 'app-motion-status',
  template: '<output>{{ reduced() ? "Reduced motion" : "Standard motion" }}</output>',
})
export class MotionStatus {
  readonly reduced = injectReducedMotion()
}
```

Call `injectMediaQuery(query, fallback?)` or `injectReducedMotion()` in an Angular injection context, such as a component field initializer.
