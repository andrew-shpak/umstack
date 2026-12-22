# Hooks

Use these hooks for stateful interaction, browser observers, accessibility announcements, and media queries. Shared behavior lives in `@umstack/core` primitives; framework packages bind those primitives to their own lifecycle and release listeners, timers, observers, and live regions on unmount.

- **Naming:** React, Remix, Solid, Vue, and Svelte export `use*` hooks. Angular exports `inject*` functions that must be called in an injection context (such as a component field initializer) and return signals. Remix hooks take the component `handle` as their first argument and are called during setup; read returned accessors in the render closure.
- **SSR safety:** Every hook is safe to call during server rendering; browser listeners, `ResizeObserver`, `matchMedia`, and live regions only attach on the client.
- **Latest callbacks:** Listeners always invoke the latest callback without resubscribing.

| Purpose | Core primitive | Hook (`use*` / Angular `inject*`) |
| --- | --- | --- |
| Open/close state | — | `useDisclosure` / `injectDisclosure` |
| Clipboard copy with status reset | `CopyController` | `useCopy` / `injectCopy` |
| Debounced values | `Debouncer` | `useDebouncedValue` / `injectDebouncedValue` |
| Keyboard shortcuts | `bindHotkey` | `useHotkey` / `injectHotkey` |
| Outside pointer presses | `observeInteractOutside` | `useInteractOutside` / `injectInteractOutside` |
| Border-box size measurement | `observeElementSize` | `useElementSize` / `injectElementSize` |
| Screen-reader announcements | `Announcer` | `useAnnouncer` / `injectAnnouncer` |
| Media queries & reduced motion | `createMediaQuery` | `useMediaQuery`, `useReducedMotion` / `injectMediaQuery`, `injectReducedMotion` |

---

## State and clipboard

### Disclosure (`useDisclosure` / `injectDisclosure`)

Manages open/closed state with `{ isOpen, open, close, toggle, setOpen }`. Accepts `{ defaultOpen?: boolean, onOpenChange?: (open: boolean) => void }`.

#### React

```tsx
import { useDisclosure } from '@umstack/react'

export function DetailsToggle() {
  const { isOpen, toggle } = useDisclosure({ defaultOpen: false })
  return <button type="button" aria-expanded={isOpen} onClick={toggle}>{isOpen ? 'Hide' : 'Show'}</button>
}
```

#### Remix

```tsx
import { on, type Handle } from '@remix-run/component'
import { useDisclosure } from '@umstack/remix'

export function DetailsToggle(handle: Handle) {
  const { isOpen, toggle } = useDisclosure(handle)
  return () => (
    <button type="button" aria-expanded={isOpen()} mix={on('click', toggle)}>
      {isOpen() ? 'Hide' : 'Show'}
    </button>
  )
}
```

#### Solid

```tsx
import { useDisclosure } from '@umstack/solid'

export function DetailsToggle() {
  const { isOpen, toggle } = useDisclosure()
  return <button type="button" aria-expanded={isOpen()} onClick={toggle}>{isOpen() ? 'Hide' : 'Show'}</button>
}
```

#### Vue

```vue
<script setup lang="ts">
import { useDisclosure } from '@umstack/vue'

const { isOpen, toggle } = useDisclosure()
</script>

<template>
  <button type="button" :aria-expanded="isOpen" @click="toggle">{{ isOpen ? 'Hide' : 'Show' }}</button>
</template>
```

#### Svelte

```svelte
<script lang="ts">
  import { useDisclosure } from '@umstack/svelte'

  const disclosure = useDisclosure()
</script>

<button type="button" aria-expanded={$disclosure} onclick={disclosure.toggle}>
  {$disclosure ? 'Hide' : 'Show'}
</button>
```

The returned object is a readable Svelte store (`$disclosure`) and also exposes `disclosure.isOpen`.

#### Angular

```ts
import { Component } from '@angular/core'
import { injectDisclosure } from '@umstack/angular'

@Component({
  selector: 'app-details-toggle',
  template: '<button type="button" [attr.aria-expanded]="disclosure.isOpen()" (click)="disclosure.toggle()">{{ disclosure.isOpen() ? "Hide" : "Show" }}</button>',
})
export class DetailsToggle {
  readonly disclosure = injectDisclosure()
}
```

### Clipboard copy (`useCopy` / `injectCopy`)

Wraps `CopyController` to copy text and expose `CopyState` (`'idle' | 'pending' | 'copied' | 'error'`) with automatic reset (`resetDelay` defaults to `2000` ms), `disabled`, `onCopy`, and `onCopyError`.

#### Web Components and vanilla JavaScript

```ts
import { CopyController } from '@umstack/core'

export function bindCopy(button: HTMLButtonElement, text: () => string) {
  const controller = new CopyController({
    text,
    disabled: () => button.disabled,
    onStateChange: state => { button.textContent = state === 'copied' ? 'Copied' : 'Copy' },
  })
  const onClick = () => controller.copy()
  button.addEventListener('click', onClick)
  return () => {
    button.removeEventListener('click', onClick)
    controller.dispose()
  }
}
```

#### React

```tsx
import { useCopy } from '@umstack/react'

export function InviteCopy({ code }: { code: string }) {
  const { state, copy } = useCopy(code, { resetDelay: 2000 })
  return <button type="button" onClick={copy}>{state === 'copied' ? 'Copied' : 'Copy code'}</button>
}
```

#### Remix

```tsx
import { on, type Handle } from '@remix-run/component'
import { useCopy } from '@umstack/remix'

export function InviteCopy(handle: Handle<{ code: string }>) {
  const { state, copy } = useCopy(handle, () => handle.props.code)
  return () => (
    <button type="button" mix={on('click', copy)}>
      {state() === 'copied' ? 'Copied' : 'Copy code'}
    </button>
  )
}
```

#### Solid

```tsx
import { useCopy } from '@umstack/solid'

export function InviteCopy(props: { code: string }) {
  const { state, copy } = useCopy(() => props.code)
  return <button type="button" onClick={copy}>{state() === 'copied' ? 'Copied' : 'Copy code'}</button>
}
```

#### Vue

```vue
<script setup lang="ts">
import { useCopy } from '@umstack/vue'

const props = defineProps<{ code: string }>()
const { state, copy } = useCopy(() => props.code)
</script>

<template>
  <button type="button" @click="copy">{{ state === 'copied' ? 'Copied' : 'Copy code' }}</button>
</template>
```

#### Svelte

```svelte
<script lang="ts">
  import { useCopy } from '@umstack/svelte'

  let { code }: { code: string } = $props()
  const clipboard = useCopy(() => code)
</script>

<button type="button" onclick={clipboard.copy}>{$clipboard === 'copied' ? 'Copied' : 'Copy code'}</button>
```

#### Angular

```ts
import { Component, input } from '@angular/core'
import { injectCopy } from '@umstack/angular'

@Component({
  selector: 'app-invite-copy',
  template: '<button type="button" (click)="clipboard.copy()">{{ clipboard.state() === "copied" ? "Copied" : "Copy code" }}</button>',
})
export class InviteCopy {
  readonly code = input.required<string>()
  readonly clipboard = injectCopy(this.code)
}
```

### Debounced value (`useDebouncedValue` / `injectDebouncedValue`)

Wraps `Debouncer` and publishes only the latest value after updates pause for `delay` ms. Pass an explicit delay; default is `200` ms in React and `300` ms in Remix, Solid, Vue, Svelte, and Angular.

#### Web Components and vanilla JavaScript

```ts
import { Debouncer } from '@umstack/core'

export function bindDebouncedSearch(input: HTMLInputElement, onSearch: (query: string) => void) {
  const debouncer = new Debouncer<string>(() => 200, onSearch)
  const onInput = () => debouncer.push(input.value)
  input.addEventListener('input', onInput)
  return () => {
    input.removeEventListener('input', onInput)
    debouncer.cancel()
  }
}
```

#### React

```tsx
import { useState } from 'react'
import { useDebouncedValue } from '@umstack/react'

export function CourseFilter() {
  const [query, setQuery] = useState('')
  const debounced = useDebouncedValue(query, 200)
  return (
    <>
      <input value={query} onChange={event => setQuery(event.target.value)} />
      <output>{debounced}</output>
    </>
  )
}
```

#### Remix

```tsx
import { on, type Handle } from '@remix-run/component'
import { useDebouncedValue } from '@umstack/remix'

export function CourseFilter(handle: Handle) {
  let query = ''
  const debounced = useDebouncedValue(handle, () => query, 200)
  return () => (
    <>
      <input value={query} mix={on('input', event => { query = event.currentTarget.value; handle.update() })} />
      <output>{debounced()}</output>
    </>
  )
}
```

#### Solid

```tsx
import { createSignal } from 'solid-js'
import { useDebouncedValue } from '@umstack/solid'

export function CourseFilter() {
  const [query, setQuery] = createSignal('')
  const debounced = useDebouncedValue(query, 200)
  return (
    <>
      <input value={query()} onInput={event => setQuery(event.currentTarget.value)} />
      <output>{debounced()}</output>
    </>
  )
}
```

#### Vue

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useDebouncedValue } from '@umstack/vue'

const query = ref('')
const debounced = useDebouncedValue(query, 200)
</script>

<template>
  <input v-model="query" />
  <output>{{ debounced }}</output>
</template>
```

#### Svelte

```svelte
<script lang="ts">
  import { useDebouncedValue } from '@umstack/svelte'

  let query = $state('')
  const debounced = useDebouncedValue(() => query, 200)
</script>

<input bind:value={query} />
<output>{$debounced}</output>
```

#### Angular

```ts
import { Component, signal } from '@angular/core'
import { injectDebouncedValue } from '@umstack/angular'

@Component({
  selector: 'app-course-filter',
  template: '<input [value]="query()" (input)="query.set($any($event.target).value)" /><output>{{ debounced() }}</output>',
})
export class CourseFilter {
  readonly query = signal('')
  readonly debounced = injectDebouncedValue(this.query, 200)
}
```

---

## Keyboard and pointer interaction

### Keyboard shortcuts (`useHotkey` / `injectHotkey`)

Wraps `bindHotkey` for combinations such as `mod+k`, `shift+enter`, `escape`, or `?`. `mod` maps to Command on Apple platforms and Control elsewhere. When a non-Latin keyboard layout (such as Ukrainian) produces a non-ASCII letter, `bindHotkey` falls back to the physical key code so `mod+k` keeps working. Single keys ignore editable fields unless `allowInInput` is set; modifier shortcuts and `escape` always fire. Options: `target`, `disabled`, `preventDefault` (defaults to `true`), `allowInInput`.

#### Web Components and vanilla JavaScript

```ts
import { bindHotkey } from '@umstack/core'

export function mountCommandShortcut(openPalette: () => void) {
  return bindHotkey('mod+k', () => openPalette())
}
```

#### React

```tsx
import { useDisclosure, useHotkey } from '@umstack/react'

export function CommandLauncher() {
  const { isOpen, open } = useDisclosure()
  useHotkey('mod+k', () => open())
  return <output>{isOpen ? 'Palette open' : 'Press Mod+K'}</output>
}
```

#### Remix

```tsx
import type { Handle } from '@remix-run/component'
import { useDisclosure, useHotkey } from '@umstack/remix'

export function CommandLauncher(handle: Handle) {
  const { isOpen, open } = useDisclosure(handle)
  useHotkey(handle, 'mod+k', () => open())
  return () => <output>{isOpen() ? 'Palette open' : 'Press Mod+K'}</output>
}
```

#### Solid

```tsx
import { useDisclosure, useHotkey } from '@umstack/solid'

export function CommandLauncher() {
  const { isOpen, open } = useDisclosure()
  useHotkey('mod+k', () => open())
  return <output>{isOpen() ? 'Palette open' : 'Press Mod+K'}</output>
}
```

#### Vue

```vue
<script setup lang="ts">
import { useDisclosure, useHotkey } from '@umstack/vue'

const { isOpen, open } = useDisclosure()
useHotkey('mod+k', () => open())
</script>

<template>
  <output>{{ isOpen ? 'Palette open' : 'Press Mod+K' }}</output>
</template>
```

#### Svelte

```svelte
<script lang="ts">
  import { useDisclosure, useHotkey } from '@umstack/svelte'

  const palette = useDisclosure()
  useHotkey('mod+k', () => palette.open())
</script>

<output>{$palette ? 'Palette open' : 'Press Mod+K'}</output>
```

#### Angular

```ts
import { Component } from '@angular/core'
import { injectDisclosure, injectHotkey } from '@umstack/angular'

@Component({
  selector: 'app-command-launcher',
  template: '<output>{{ palette.isOpen() ? "Palette open" : "Press Mod+K" }}</output>',
})
export class CommandLauncher {
  readonly palette = injectDisclosure()
  constructor() {
    injectHotkey('mod+k', () => this.palette.open())
  }
}
```

### Outside press detection (`useInteractOutside` / `injectInteractOutside`)

Wraps `observeInteractOutside`. Reports a completed pointer press (`pointerdown` followed by `pointerup`) outside every given element, ignoring touch scrolls and presses that start or end inside. Pass both the panel and its toggle button so clicking the trigger can still toggle cleanly. Accepts `{ disabled?: boolean }`.

#### Web Components and vanilla JavaScript

```ts
import { observeInteractOutside } from '@umstack/core'

export function dismissOnOutsidePress(panel: HTMLElement, trigger: HTMLElement, close: () => void) {
  return observeInteractOutside(() => [panel, trigger], () => close())
}
```

#### React

```tsx
import { useRef } from 'react'
import { useDisclosure, useInteractOutside } from '@umstack/react'

export function QuickPanel() {
  const { isOpen, toggle, close } = useDisclosure()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  useInteractOutside([panelRef, triggerRef], close, { disabled: !isOpen })
  return (
    <>
      <button ref={triggerRef} type="button" onClick={toggle}>Filters</button>
      <div ref={panelRef} hidden={!isOpen}>Panel content</div>
    </>
  )
}
```

#### Remix

```tsx
import { on, ref, type Handle } from '@remix-run/component'
import { useDisclosure, useInteractOutside } from '@umstack/remix'

export function QuickPanel(handle: Handle) {
  const { isOpen, toggle, close } = useDisclosure(handle)
  let trigger: HTMLButtonElement | null = null
  let panel: HTMLDivElement | null = null
  useInteractOutside(handle, () => [panel, trigger], close, { disabled: () => !isOpen() })
  return () => (
    <>
      <button type="button" mix={[ref(node => { trigger = node }), on('click', toggle)]}>Filters</button>
      <div hidden={!isOpen()} mix={ref(node => { panel = node })}>Panel content</div>
    </>
  )
}
```

#### Solid

```tsx
import { useDisclosure, useInteractOutside } from '@umstack/solid'

export function QuickPanel() {
  const { isOpen, toggle, close } = useDisclosure()
  let trigger: HTMLButtonElement | undefined
  let panel: HTMLDivElement | undefined
  useInteractOutside(() => [panel, trigger], close, { disabled: () => !isOpen() })
  return (
    <>
      <button ref={trigger} type="button" onClick={toggle}>Filters</button>
      <div ref={panel} hidden={!isOpen()}>Panel content</div>
    </>
  )
}
```

#### Vue

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useDisclosure, useInteractOutside } from '@umstack/vue'

const { isOpen, toggle, close } = useDisclosure()
const triggerRef = ref<HTMLButtonElement | null>(null)
const panelRef = ref<HTMLDivElement | null>(null)
useInteractOutside([panelRef, triggerRef], close, { disabled: () => !isOpen.value })
</script>

<template>
  <button ref="triggerRef" type="button" @click="toggle">Filters</button>
  <div ref="panelRef" :hidden="!isOpen">Panel content</div>
</template>
```

#### Svelte

```svelte
<script lang="ts">
  import { useDisclosure, useInteractOutside } from '@umstack/svelte'

  const panelState = useDisclosure()
  let trigger: HTMLButtonElement | undefined
  let panel: HTMLDivElement | undefined
  useInteractOutside(() => [panel, trigger], panelState.close, { disabled: () => !$panelState })
</script>

<button bind:this={trigger} type="button" onclick={panelState.toggle}>Filters</button>
<div bind:this={panel} hidden={!$panelState}>Panel content</div>
```

#### Angular

```ts
import { Component, ElementRef, viewChild } from '@angular/core'
import { injectDisclosure, injectInteractOutside } from '@umstack/angular'

@Component({
  selector: 'app-quick-panel',
  template: `
    <button #trigger type="button" (click)="panelState.toggle()">Filters</button>
    <div #panel [hidden]="!panelState.isOpen()">Panel content</div>
  `,
})
export class QuickPanel {
  readonly panelState = injectDisclosure()
  private readonly trigger = viewChild<ElementRef<HTMLButtonElement>>('trigger')
  private readonly panel = viewChild<ElementRef<HTMLDivElement>>('panel')

  constructor() {
    injectInteractOutside([this.panel, this.trigger], () => this.panelState.close(), {
      disabled: () => !this.panelState.isOpen(),
    })
  }
}
```

---

## Layout measurement and announcements

### Element size (`useElementSize` / `injectElementSize`)

Wraps `observeElementSize` (`ResizeObserver` on the element's border box), starting at `{ width: 0, height: 0 }` before the first measurement and disconnecting on unmount.

#### Web Components and vanilla JavaScript

```ts
import { observeElementSize } from '@umstack/core'

export function trackBoxSize(box: HTMLElement, output: HTMLOutputElement) {
  return observeElementSize(box, ({ width, height }) => {
    output.value = `${Math.round(width)}x${Math.round(height)}`
  })
}
```

#### React

```tsx
import { useElementSize } from '@umstack/react'

export function MeasuredCard() {
  const { ref, width, height } = useElementSize<HTMLDivElement>()
  return <div ref={ref}>{width}x{height}</div>
}
```

React returns a callback `ref` along with `width` and `height`.

#### Remix

```tsx
import type { Handle } from '@remix-run/component'
import { useElementSize } from '@umstack/remix'

export function MeasuredCard(handle: Handle) {
  const { size, mix } = useElementSize(handle)
  return () => <div mix={mix}>{size().width}x{size().height}</div>
}
```

Attach `mix={mix}` to the element or pass an element/accessor as the second argument.

#### Solid

```tsx
import { useElementSize } from '@umstack/solid'

export function MeasuredCard() {
  let box: HTMLDivElement | undefined
  const size = useElementSize(() => box)
  return <div ref={box}>{size().width}x{size().height}</div>
}
```

#### Vue

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useElementSize } from '@umstack/vue'

const box = ref<HTMLDivElement | null>(null)
const { width, height } = useElementSize(box)
</script>

<template>
  <div ref="box">{{ width }}x{{ height }}</div>
</template>
```

#### Svelte

```svelte
<script lang="ts">
  import { useElementSize } from '@umstack/svelte'

  const size = useElementSize()
</script>

<div {@attach size.attach}>{$size.width}x{$size.height}</div>
```

You can also pass a target getter (`useElementSize(() => box)`) instead of `{@attach size.attach}`.

#### Angular

```ts
import { Component, ElementRef, viewChild } from '@angular/core'
import { injectElementSize } from '@umstack/angular'

@Component({
  selector: 'app-measured-card',
  template: '<div #box>{{ size().width }}x{{ size().height }}</div>',
})
export class MeasuredCard {
  private readonly box = viewChild<ElementRef<HTMLDivElement>>('box')
  readonly size = injectElementSize(this.box)
}
```

### Live-region announcements (`useAnnouncer` / `injectAnnouncer`)

Wraps `Announcer` to announce `'polite'` (default, `role="status"`) or `'assertive'` (`role="alert"`) messages to screen readers. When focus is inside an open modal `<dialog>`, `Announcer` moves its live region into that dialog so it is not made inert. Live regions are removed on unmount.

> Note: React and Vue return the `announce` function directly; Remix, Solid, Svelte, and Angular return `{ announce }`.

#### Web Components and vanilla JavaScript

```ts
import { Announcer } from '@umstack/core'

export function bindSaveAnnouncement(button: HTMLButtonElement) {
  const announcer = new Announcer()
  const onClick = () => announcer.announce('Saved', 'polite')
  button.addEventListener('click', onClick)
  return () => {
    button.removeEventListener('click', onClick)
    announcer.dispose()
  }
}
```

#### React

```tsx
import { useAnnouncer } from '@umstack/react'

export function SaveAction() {
  const announce = useAnnouncer()
  return <button type="button" onClick={() => announce('Saved')}>Save</button>
}
```

#### Remix

```tsx
import { on, type Handle } from '@remix-run/component'
import { useAnnouncer } from '@umstack/remix'

export function SaveAction(handle: Handle) {
  const { announce } = useAnnouncer(handle)
  return () => <button type="button" mix={on('click', () => announce('Saved'))}>Save</button>
}
```

#### Solid

```tsx
import { useAnnouncer } from '@umstack/solid'

export function SaveAction() {
  const { announce } = useAnnouncer()
  return <button type="button" onClick={() => announce('Saved')}>Save</button>
}
```

#### Vue

```vue
<script setup lang="ts">
import { useAnnouncer } from '@umstack/vue'

const announce = useAnnouncer()
</script>

<template>
  <button type="button" @click="announce('Saved')">Save</button>
</template>
```

#### Svelte

```svelte
<script lang="ts">
  import { useAnnouncer } from '@umstack/svelte'

  const { announce } = useAnnouncer()
</script>

<button type="button" onclick={() => announce('Saved')}>Save</button>
```

#### Angular

```ts
import { Component } from '@angular/core'
import { injectAnnouncer } from '@umstack/angular'

@Component({
  selector: 'app-save-action',
  template: '<button type="button" (click)="announcer.announce(\'Saved\')">Save</button>',
})
export class SaveAction {
  readonly announcer = injectAnnouncer()
}
```

---

## Media queries and reduced motion

Use these hooks when JavaScript behavior depends on a browser media query. For styling and CSS animations, use `@media` in the stylesheet.

- `useMediaQuery(query, fallback?)` tracks a query such as `(pointer: coarse)` or `(min-width: 48rem)`. The fallback defaults to `false` and is used during server rendering and when `matchMedia` is unavailable. React and Vue also track changes to the query argument.
- `useReducedMotion()` tracks `prefers-reduced-motion: reduce` and defaults to `true` before the browser preference is known. Start optional JavaScript animations only when it returns `false`.
- Framework bindings release their listeners on unmount. The core subscription returns its cleanup function for the caller to use.

### Web Components and vanilla JavaScript

```ts
import { createMediaQuery, reducedMotionQuery } from '@umstack/core'

export function mountMotionStatus(output: HTMLOutputElement) {
  return createMediaQuery(reducedMotionQuery, true).subscribe(reduced => {
    output.value = reduced ? 'Reduced motion' : 'Standard motion'
  })
}
```

`subscribe` reports the current match immediately and on changes. Call the returned function when removing the output. A custom element can run setup in `connectedCallback` and call the cleanup in `disconnectedCallback`. Use `getSnapshot()` for a one-time read.

### React

```tsx
import { useReducedMotion } from '@umstack/react'

export function MotionStatus() {
  const reduced = useReducedMotion()
  return <output>{reduced ? 'Reduced motion' : 'Standard motion'}</output>
}
```

### Remix

```tsx
import type { Handle } from '@remix-run/component'
import { useReducedMotion } from '@umstack/remix'

export function MotionStatus(handle: Handle) {
  const reduced = useReducedMotion(handle)
  return () => <output>{reduced() ? 'Reduced motion' : 'Standard motion'}</output>
}
```

Pass the handle as the first argument to `useMediaQuery(handle, query, fallback?)` as well. Call the hook in setup and read the returned accessor in the render closure.

### Solid

```tsx
import { useReducedMotion } from '@umstack/solid'

export function MotionStatus() {
  const reduced = useReducedMotion()
  return <output>{reduced() ? 'Reduced motion' : 'Standard motion'}</output>
}
```

### Vue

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

### Svelte

```svelte
<script lang="ts">
  import { useReducedMotion } from '@umstack/svelte'

  const reduced = useReducedMotion()
</script>

<output>{$reduced ? 'Reduced motion' : 'Standard motion'}</output>
```

### Angular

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
