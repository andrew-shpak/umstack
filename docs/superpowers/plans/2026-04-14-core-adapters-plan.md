# Core + Framework Adapters Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Restructure the monorepo into @umstack/core (Web Components + CSS) with 5 framework adapters and updated playground.

**Architecture:** Core defines Custom Elements (light DOM) that set CSS classes and data-attributes. Existing CSS moves to core unchanged. Each framework adapter imports core and wraps with idiomatic typed components. Playground uses core directly with framework code examples via global selector.

**Tech Stack:** Custom Elements v1, Vite 8, tsgo, Vitest, pnpm workspaces. React 19, Vue 3.5+, Angular 19, SolidJS 1.9+, Remix 3.

---

## Task 1: Create @umstack/core Package Scaffold

**Files:**
- Create: `packages/core/package.json`
- Create: `packages/core/tsconfig.json`
- Create: `packages/core/vite.config.ts`
- Create: `packages/core/vitest.config.ts`
- Create: `packages/core/src/types.ts`
- Create: `packages/core/src/index.ts`
- Modify: `pnpm-workspace.yaml`

- [ ] **Step 1: Create `packages/core/package.json`**

```json
{
  "name": "@umstack/core",
  "version": "0.1.0",
  "description": "Framework-agnostic Web Components and CSS for the umstack design system",
  "license": "MIT",
  "type": "module",
  "main": "./dist/core.cjs",
  "module": "./dist/core.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "import": "./dist/core.js",
      "require": "./dist/core.cjs",
      "types": "./dist/index.d.ts"
    },
    "./css": "./dist/core.css",
    "./css/button.css": "./dist/button.css",
    "./css/input.css": "./dist/input.css",
    "./css/modal.css": "./dist/modal.css"
  },
  "sideEffects": [
    "*.css"
  ],
  "files": [
    "dist"
  ],
  "scripts": {
    "build": "tsgo --emitDeclarationOnly && vite build",
    "typecheck": "tsgo --noEmit",
    "test": "vitest run"
  },
  "devDependencies": {
    "@typescript/native-preview": "7.0.0-dev.20260413.1",
    "vite": "^8.0.8",
    "vitest": "^4.1.4"
  }
}
```

- [ ] **Step 2: Create `packages/core/tsconfig.json`**

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "declaration": true,
    "declarationDir": "./dist",
    "emitDeclarationOnly": true,
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src"]
}
```

- [ ] **Step 3: Create `packages/core/vite.config.ts`**

```ts
import { resolve } from 'node:path'
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    lib: {
      entry: resolve(import.meta.dirname, 'src/index.ts'),
      formats: ['es', 'cjs'],
      fileName: 'core',
    },
    rolldownOptions: {
      output: {
        assetFileNames: '[name].[ext]',
      },
    },
  },
})
```

- [ ] **Step 4: Create `packages/core/vitest.config.ts`**

```ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['src/**/__tests__/**/*.test.ts'],
    environment: 'jsdom',
  },
})
```

- [ ] **Step 5: Create `packages/core/src/types.ts`**

```ts
export type ButtonVariant = 'solid' | 'bordered' | 'light' | 'flat' | 'faded' | 'shadow' | 'ghost'
export type InputVariant = 'flat' | 'bordered' | 'faded' | 'underlined'
export type SemanticColor = 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger'
export type Size = 'sm' | 'md' | 'lg'
export type Radius = 'none' | 'sm' | 'md' | 'lg' | 'full'
export type Shadow = 'none' | 'sm' | 'md' | 'lg'
export type LabelPlacement = 'inside' | 'outside' | 'outside-left'

export type ModalSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | 'full'
export type ModalRadius = 'none' | 'sm' | 'md' | 'lg'
export type ModalPlacement = 'auto' | 'center' | 'top' | 'top-center' | 'bottom' | 'bottom-center'
export type ModalBackdrop = 'transparent' | 'opaque' | 'blur'
export type ModalScrollBehavior = 'normal' | 'inside' | 'outside'
```

- [ ] **Step 6: Create `packages/core/src/index.ts`**

```ts
// CSS side-effect imports — bundler extracts these into core.css
import './css/button.css'
import './css/input.css'
import './css/modal.css'

// Custom Elements
export { UmButton } from './elements/um-button'
export { UmButtonGroup } from './elements/um-button-group'
export { UmInput } from './elements/um-input'
export { UmModal } from './elements/um-modal'
export { UmModalHeader } from './elements/um-modal-header'
export { UmModalBody } from './elements/um-modal-body'
export { UmModalFooter } from './elements/um-modal-footer'

// Types
export type {
  ButtonVariant,
  InputVariant,
  SemanticColor,
  Size,
  Radius,
  Shadow,
  LabelPlacement,
  ModalSize,
  ModalRadius,
  ModalPlacement,
  ModalBackdrop,
  ModalScrollBehavior,
} from './types'

// Auto-register all elements
export { registerAll } from './register'
```

- [ ] **Step 7: Update `pnpm-workspace.yaml` to ensure `packages/core` is included**

The existing workspace config already covers `packages/*`, so no change is needed. Verify it reads:

```yaml
packages:
  - packages/*
  - playground
```

---

## Task 2: Move CSS to Core

**Files:**
- Create: `packages/core/src/css/button.css`
- Create: `packages/core/src/css/input.css`
- Create: `packages/core/src/css/modal.css`

- [ ] **Step 1: Copy `packages/library/src/components/button.css` to `packages/core/src/css/button.css`**

The file contents are identical to the existing `packages/library/src/components/button.css`. Copy the file as-is. The CSS uses `.btn`, `.btn-spinner`, `.btn-group` classes with `data-*` attribute selectors, which the new custom elements will set.

- [ ] **Step 2: Copy `packages/library/src/components/input.css` to `packages/core/src/css/input.css`**

Copy identically from `packages/library/src/components/input.css`. Uses `.input-wrapper`, `.input-label`, `.input-field-wrapper`, `.input-inner-wrapper`, `.input`, `.input-clear-btn`, `.input-helper`, `.input-description`, `.input-error` classes.

- [ ] **Step 3: Copy `packages/library/src/components/modal.css` to `packages/core/src/css/modal.css`**

Copy identically from `packages/library/src/components/modal.css`. Uses `.modal`, `.modal-close-btn`, `.modal-header`, `.modal-body`, `.modal-footer` classes with `data-*` attribute selectors.

---

## Task 3: Implement UmButton and UmButtonGroup Custom Elements with Tests

**Files:**
- Create: `packages/core/src/elements/um-button.ts`
- Create: `packages/core/src/elements/um-button-group.ts`
- Create: `packages/core/src/__tests__/um-button.test.ts`
- Create: `packages/core/src/__tests__/um-button-group.test.ts`

- [ ] **Step 1: Create `packages/core/src/elements/um-button.ts`**

```ts
import type { ButtonVariant, SemanticColor, Size, Radius } from '../types'

const OBSERVED = [
  'variant', 'color', 'size', 'radius',
  'full-width', 'icon-only', 'disable-animation',
  'disabled', 'loading', 'spinner-placement',
  'href', 'type', 'name', 'value', 'form', 'title',
] as const

export class UmButton extends HTMLElement {
  static observedAttributes = [...OBSERVED]

  connectedCallback() {
    this.#render()
  }

  attributeChangedCallback() {
    if (this.isConnected) this.#render()
  }

  get variant(): ButtonVariant { return (this.getAttribute('variant') as ButtonVariant) ?? 'flat' }
  set variant(v: ButtonVariant) { this.setAttribute('variant', v) }

  get color(): SemanticColor { return (this.getAttribute('color') as SemanticColor) ?? 'default' }
  set color(v: SemanticColor) { this.setAttribute('color', v) }

  get size(): Size { return (this.getAttribute('size') as Size) ?? 'md' }
  set size(v: Size) { this.setAttribute('size', v) }

  get radius(): Radius | null { return this.getAttribute('radius') as Radius | null }
  set radius(v: Radius | null) { v ? this.setAttribute('radius', v) : this.removeAttribute('radius') }

  get fullWidth(): boolean { return this.hasAttribute('full-width') }
  set fullWidth(v: boolean) { v ? this.setAttribute('full-width', '') : this.removeAttribute('full-width') }

  get iconOnly(): boolean { return this.hasAttribute('icon-only') }
  set iconOnly(v: boolean) { v ? this.setAttribute('icon-only', '') : this.removeAttribute('icon-only') }

  get disableAnimation(): boolean { return this.hasAttribute('disable-animation') }
  set disableAnimation(v: boolean) { v ? this.setAttribute('disable-animation', '') : this.removeAttribute('disable-animation') }

  get loading(): boolean { return this.hasAttribute('loading') }
  set loading(v: boolean) { v ? this.setAttribute('loading', '') : this.removeAttribute('loading') }

  get spinnerPlacement(): 'start' | 'end' {
    return (this.getAttribute('spinner-placement') as 'start' | 'end') ?? 'start'
  }

  #render() {
    let variant = this.variant
    let color = this.color
    let size = this.size
    let radius = this.radius
    let isDisabled = this.hasAttribute('disabled') || this.loading
    let isLoading = this.loading
    let spinnerPlacement = this.spinnerPlacement
    let href = this.getAttribute('href')
    let btnType = this.getAttribute('type') ?? 'button'
    let name = this.getAttribute('name')
    let value = this.getAttribute('value')
    let form = this.getAttribute('form')
    let title = this.getAttribute('title')

    // Collect existing slotted children before clearing
    let children: Node[] = []
    let startSlot: Node[] = []
    let endSlot: Node[] = []
    for (let child of Array.from(this.childNodes)) {
      if (child instanceof HTMLElement) {
        if (child.getAttribute('slot') === 'start') { startSlot.push(child); continue }
        if (child.getAttribute('slot') === 'end') { endSlot.push(child); continue }
      }
      children.push(child)
    }

    // Build the inner element
    let inner: HTMLElement
    if (href && !isDisabled) {
      inner = document.createElement('a')
      inner.setAttribute('href', href)
    } else if (href) {
      inner = document.createElement('a')
      inner.setAttribute('aria-disabled', 'true')
      inner.setAttribute('tabindex', '-1')
    } else {
      let btn = document.createElement('button')
      btn.type = btnType
      if (name) btn.name = name
      if (value) btn.value = value
      if (form) btn.setAttribute('form', form)
      btn.disabled = isDisabled
      inner = btn
    }

    inner.className = 'btn'
    inner.setAttribute('data-variant', variant)
    inner.setAttribute('data-color', color)
    inner.setAttribute('data-size', size)
    if (radius) inner.setAttribute('data-radius', radius)
    if (this.fullWidth) inner.setAttribute('data-full-width', '')
    if (this.iconOnly) inner.setAttribute('data-icon-only', '')
    if (isDisabled) inner.setAttribute('data-disabled', 'true')
    if (isLoading) {
      inner.setAttribute('data-loading', 'true')
      inner.setAttribute('aria-busy', 'true')
    }
    if (this.disableAnimation) inner.setAttribute('data-disable-animation', '')
    if (title) inner.setAttribute('title', title)

    // Spinner element
    let spinner: HTMLElement | null = null
    if (isLoading) {
      spinner = document.createElement('span')
      spinner.className = 'btn-spinner'
    }

    // Assemble contents
    if (spinner && spinnerPlacement === 'start') inner.append(spinner)
    for (let node of startSlot) inner.append(node)
    for (let node of children) inner.append(node)
    for (let node of endSlot) inner.append(node)
    if (spinner && spinnerPlacement === 'end') inner.append(spinner)

    this.replaceChildren(inner)
  }
}
```

- [ ] **Step 2: Create `packages/core/src/elements/um-button-group.ts`**

```ts
import type { ButtonVariant, SemanticColor, Size } from '../types'

export class UmButtonGroup extends HTMLElement {
  static observedAttributes = ['variant', 'color', 'size', 'full-width']

  connectedCallback() {
    this.#applyAttributes()
  }

  attributeChangedCallback() {
    if (this.isConnected) this.#applyAttributes()
  }

  get variant(): ButtonVariant | null { return this.getAttribute('variant') as ButtonVariant | null }
  get color(): SemanticColor | null { return this.getAttribute('color') as SemanticColor | null }
  get size(): Size | null { return this.getAttribute('size') as Size | null }
  get fullWidth(): boolean { return this.hasAttribute('full-width') }

  #applyAttributes() {
    // The host element acts as the group container
    this.classList.add('btn-group')
    this.setAttribute('role', 'group')
    if (this.fullWidth) this.setAttribute('data-full-width', '')
    else this.removeAttribute('data-full-width')
    if (this.variant) this.setAttribute('data-variant', this.variant)
    if (this.color) this.setAttribute('data-color', this.color)
    if (this.size) this.setAttribute('data-size', this.size)
  }
}
```

- [ ] **Step 3: Create `packages/core/src/__tests__/um-button.test.ts`**

```ts
import { describe, it, expect, beforeAll } from 'vitest'
import { UmButton } from '../elements/um-button'

beforeAll(() => {
  if (!customElements.get('um-button')) {
    customElements.define('um-button', UmButton)
  }
})

function create(attrs: Record<string, string> = {}, text = 'Click'): UmButton {
  let el = document.createElement('um-button') as UmButton
  for (let [k, v] of Object.entries(attrs)) el.setAttribute(k, v)
  el.textContent = text
  document.body.appendChild(el)
  return el
}

function cleanup(el: HTMLElement) {
  el.remove()
}

describe('UmButton', () => {
  it('renders a button element with default data attributes', () => {
    let el = create()
    let btn = el.querySelector('button')!
    expect(btn).toBeTruthy()
    expect(btn.getAttribute('data-variant')).toBe('flat')
    expect(btn.getAttribute('data-color')).toBe('default')
    expect(btn.getAttribute('data-size')).toBe('md')
    expect(btn.type).toBe('button')
    expect(btn.className).toBe('btn')
    cleanup(el)
  })

  it('applies custom variant, color, size', () => {
    let el = create({ variant: 'solid', color: 'primary', size: 'lg' })
    let btn = el.querySelector('button')!
    expect(btn.getAttribute('data-variant')).toBe('solid')
    expect(btn.getAttribute('data-color')).toBe('primary')
    expect(btn.getAttribute('data-size')).toBe('lg')
    cleanup(el)
  })

  it('renders as anchor when href is set', () => {
    let el = create({ href: '/about' }, 'About')
    let a = el.querySelector('a')!
    expect(a).toBeTruthy()
    expect(a.getAttribute('href')).toBe('/about')
    expect(a.className).toBe('btn')
    cleanup(el)
  })

  it('sets disabled state', () => {
    let el = create({ disabled: '' })
    let btn = el.querySelector('button')!
    expect(btn.disabled).toBe(true)
    expect(btn.getAttribute('data-disabled')).toBe('true')
    cleanup(el)
  })

  it('shows spinner when loading', () => {
    let el = create({ loading: '' })
    let btn = el.querySelector('button')!
    expect(btn.disabled).toBe(true)
    expect(btn.getAttribute('data-loading')).toBe('true')
    expect(btn.getAttribute('aria-busy')).toBe('true')
    let spinner = btn.querySelector('.btn-spinner')
    expect(spinner).toBeTruthy()
    cleanup(el)
  })

  it('sets data-full-width', () => {
    let el = create({ 'full-width': '' })
    let btn = el.querySelector('button')!
    expect(btn.hasAttribute('data-full-width')).toBe(true)
    cleanup(el)
  })

  it('sets data-icon-only', () => {
    let el = create({ 'icon-only': '' })
    let btn = el.querySelector('button')!
    expect(btn.hasAttribute('data-icon-only')).toBe(true)
    cleanup(el)
  })

  it('sets radius data attribute', () => {
    let el = create({ radius: 'full' })
    let btn = el.querySelector('button')!
    expect(btn.getAttribute('data-radius')).toBe('full')
    cleanup(el)
  })

  it('sets disable-animation attribute', () => {
    let el = create({ 'disable-animation': '' })
    let btn = el.querySelector('button')!
    expect(btn.hasAttribute('data-disable-animation')).toBe(true)
    cleanup(el)
  })

  it('passes name, value, form to inner button', () => {
    let el = create({ name: 'action', value: 'delete', form: 'my-form' })
    let btn = el.querySelector('button')!
    expect(btn.name).toBe('action')
    expect(btn.value).toBe('delete')
    expect(btn.getAttribute('form')).toBe('my-form')
    cleanup(el)
  })

  it('renders anchor as disabled when href + disabled', () => {
    let el = create({ href: '/about', disabled: '' }, 'About')
    let a = el.querySelector('a')!
    expect(a.getAttribute('aria-disabled')).toBe('true')
    expect(a.getAttribute('tabindex')).toBe('-1')
    cleanup(el)
  })

  it('re-renders when attribute changes', () => {
    let el = create({ variant: 'flat' })
    let btn1 = el.querySelector('button')!
    expect(btn1.getAttribute('data-variant')).toBe('flat')
    el.setAttribute('variant', 'solid')
    let btn2 = el.querySelector('button')!
    expect(btn2.getAttribute('data-variant')).toBe('solid')
    cleanup(el)
  })
})
```

- [ ] **Step 4: Create `packages/core/src/__tests__/um-button-group.test.ts`**

```ts
import { describe, it, expect, beforeAll } from 'vitest'
import { UmButtonGroup } from '../elements/um-button-group'

beforeAll(() => {
  if (!customElements.get('um-button-group')) {
    customElements.define('um-button-group', UmButtonGroup)
  }
})

describe('UmButtonGroup', () => {
  it('applies btn-group class and role=group', () => {
    let el = document.createElement('um-button-group') as UmButtonGroup
    document.body.appendChild(el)
    expect(el.classList.contains('btn-group')).toBe(true)
    expect(el.getAttribute('role')).toBe('group')
    el.remove()
  })

  it('sets data attributes from host attributes', () => {
    let el = document.createElement('um-button-group') as UmButtonGroup
    el.setAttribute('variant', 'solid')
    el.setAttribute('color', 'primary')
    el.setAttribute('size', 'sm')
    el.setAttribute('full-width', '')
    document.body.appendChild(el)
    expect(el.getAttribute('data-variant')).toBe('solid')
    expect(el.getAttribute('data-color')).toBe('primary')
    expect(el.getAttribute('data-size')).toBe('sm')
    expect(el.hasAttribute('data-full-width')).toBe(true)
    el.remove()
  })
})
```

---

## Task 4: Implement UmInput Custom Element with Tests

**Files:**
- Create: `packages/core/src/elements/um-input.ts`
- Create: `packages/core/src/__tests__/um-input.test.ts`

- [ ] **Step 1: Create `packages/core/src/elements/um-input.ts`**

```ts
import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement } from '../types'

const OBSERVED = [
  'variant', 'color', 'size', 'radius', 'label-placement',
  'type', 'name', 'value', 'placeholder', 'label',
  'description', 'error-message', 'disabled', 'readonly',
  'required', 'clearable', 'autocomplete',
  'minlength', 'maxlength', 'min', 'max', 'step', 'pattern',
] as const

export class UmInput extends HTMLElement {
  static observedAttributes = [...OBSERVED]

  #inputEl: HTMLInputElement | null = null
  #rendered = false

  connectedCallback() {
    this.#render()
  }

  attributeChangedCallback() {
    if (this.isConnected) this.#render()
  }

  get inputElement(): HTMLInputElement | null { return this.#inputEl }

  get variant(): InputVariant | null { return this.getAttribute('variant') as InputVariant | null }
  set variant(v: InputVariant | null) { v ? this.setAttribute('variant', v) : this.removeAttribute('variant') }

  get color(): SemanticColor | null { return this.getAttribute('color') as SemanticColor | null }
  set color(v: SemanticColor | null) { v ? this.setAttribute('color', v) : this.removeAttribute('color') }

  get size(): Size | null { return this.getAttribute('size') as Size | null }
  set size(v: Size | null) { v ? this.setAttribute('size', v) : this.removeAttribute('size') }

  get radius(): Radius | null { return this.getAttribute('radius') as Radius | null }
  set radius(v: Radius | null) { v ? this.setAttribute('radius', v) : this.removeAttribute('radius') }

  get labelPlacement(): LabelPlacement { return (this.getAttribute('label-placement') as LabelPlacement) ?? 'inside' }
  set labelPlacement(v: LabelPlacement) { this.setAttribute('label-placement', v) }

  get clearable(): boolean {
    let attr = this.getAttribute('clearable')
    return attr === null || attr !== 'false'
  }

  get value(): string { return this.#inputEl?.value ?? '' }
  set value(v: string) { if (this.#inputEl) this.#inputEl.value = v }

  #render() {
    let variant = this.variant
    let color = this.color
    let size = this.size
    let radius = this.radius
    let labelPlacement = this.labelPlacement
    let isInside = labelPlacement === 'inside'
    let type = this.getAttribute('type') ?? 'text'
    let name = this.getAttribute('name')
    let value = this.getAttribute('value')
    let placeholder = this.getAttribute('placeholder')
    let label = this.getAttribute('label')
    let description = this.getAttribute('description')
    let errorMessage = this.getAttribute('error-message')
    let isDisabled = this.hasAttribute('disabled')
    let isReadonly = this.hasAttribute('readonly')
    let isRequired = this.hasAttribute('required')
    let clearable = this.clearable && !isDisabled && !isReadonly
    let autoComplete = this.getAttribute('autocomplete') ?? 'off'
    let minLength = this.getAttribute('minlength')
    let maxLength = this.getAttribute('maxlength')
    let min = this.getAttribute('min')
    let max = this.getAttribute('max')
    let step = this.getAttribute('step')
    let pattern = this.getAttribute('pattern')
    let helperId = name ? `${name}-helper` : undefined

    // Preserve current input value across re-renders if possible
    let currentValue = this.#inputEl?.value

    // Root wrapper
    let wrapper = document.createElement('div')
    wrapper.className = 'input-wrapper'
    if (variant) wrapper.setAttribute('data-variant', variant)
    if (color) wrapper.setAttribute('data-color', color)
    if (size) wrapper.setAttribute('data-size', size)
    if (radius) wrapper.setAttribute('data-radius', radius)
    wrapper.setAttribute('data-label-placement', labelPlacement)
    if (isDisabled) wrapper.setAttribute('data-disabled', 'true')
    if (isRequired) wrapper.setAttribute('data-required', 'true')
    if (errorMessage) wrapper.setAttribute('data-invalid', 'true')

    // Label
    let labelEl: HTMLLabelElement | null = null
    if (label) {
      labelEl = document.createElement('label')
      labelEl.className = 'input-label'
      labelEl.textContent = label
    }

    // Outside label
    if (!isInside && labelEl) wrapper.append(labelEl)

    // Main wrapper
    let mainWrapper = document.createElement('div')
    mainWrapper.className = 'input-main-wrapper'

    // Field wrapper
    let fieldWrapper = document.createElement('div')
    fieldWrapper.className = 'input-field-wrapper'

    // Inside label
    if (isInside && labelEl) fieldWrapper.append(labelEl)

    // Inner wrapper
    let innerWrapper = document.createElement('div')
    innerWrapper.className = 'input-inner-wrapper'

    // Start content slot
    let startSlot = document.createElement('slot')
    startSlot.name = 'start'
    innerWrapper.append(startSlot)

    // Input
    let input = document.createElement('input')
    input.className = 'input'
    input.type = type
    if (name) input.name = name
    if (currentValue !== undefined) input.value = currentValue
    else if (value !== null) input.value = value
    if (placeholder) input.placeholder = placeholder
    else if (clearable) input.placeholder = ' '
    input.disabled = isDisabled
    input.readOnly = isReadonly
    input.required = isRequired
    input.autocomplete = autoComplete
    if (minLength) input.minLength = Number(minLength)
    if (maxLength) input.maxLength = Number(maxLength)
    if (min) input.min = min
    if (max) input.max = max
    if (step) input.step = step
    if (pattern) input.pattern = pattern
    if (errorMessage) input.setAttribute('aria-invalid', 'true')
    if (helperId) input.setAttribute('aria-describedby', helperId)
    this.#inputEl = input

    input.addEventListener('input', () => {
      this.dispatchEvent(new CustomEvent('um-input', {
        bubbles: true,
        detail: { value: input.value },
      }))
    })

    innerWrapper.append(input)

    // Clear button
    if (clearable) {
      let clearBtn = document.createElement('button')
      clearBtn.className = 'input-clear-btn'
      clearBtn.type = 'button'
      clearBtn.setAttribute('aria-label', 'Clear')
      clearBtn.tabIndex = -1

      let svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
      svg.setAttribute('aria-hidden', 'true')
      svg.setAttribute('viewBox', '0 0 24 24')
      svg.setAttribute('fill', 'none')
      svg.setAttribute('stroke', 'currentColor')
      svg.setAttribute('stroke-width', '2')
      svg.setAttribute('stroke-linecap', 'round')
      svg.setAttribute('stroke-linejoin', 'round')
      let line1 = document.createElementNS('http://www.w3.org/2000/svg', 'line')
      line1.setAttribute('x1', '18')
      line1.setAttribute('x2', '6')
      line1.setAttribute('y1', '6')
      line1.setAttribute('y2', '18')
      let line2 = document.createElementNS('http://www.w3.org/2000/svg', 'line')
      line2.setAttribute('x1', '6')
      line2.setAttribute('x2', '18')
      line2.setAttribute('y1', '6')
      line2.setAttribute('y2', '18')
      svg.append(line1, line2)
      clearBtn.append(svg)

      clearBtn.addEventListener('click', () => {
        input.value = ''
        input.focus()
        input.dispatchEvent(new Event('input', { bubbles: true }))
      })

      innerWrapper.append(clearBtn)
    }

    // End content slot
    let endSlot = document.createElement('slot')
    endSlot.name = 'end'
    innerWrapper.append(endSlot)

    fieldWrapper.append(innerWrapper)
    mainWrapper.append(fieldWrapper)

    // Helper text
    if (description || errorMessage) {
      let helper = document.createElement('div')
      helper.className = 'input-helper'
      if (helperId) helper.id = helperId
      let span = document.createElement('span')
      if (errorMessage) {
        span.className = 'input-error'
        span.textContent = errorMessage
      } else if (description) {
        span.className = 'input-description'
        span.textContent = description
      }
      helper.append(span)
      mainWrapper.append(helper)
    }

    wrapper.append(mainWrapper)
    this.replaceChildren(wrapper)
  }
}
```

- [ ] **Step 2: Create `packages/core/src/__tests__/um-input.test.ts`**

```ts
import { describe, it, expect, beforeAll } from 'vitest'
import { UmInput } from '../elements/um-input'

beforeAll(() => {
  if (!customElements.get('um-input')) {
    customElements.define('um-input', UmInput)
  }
})

function create(attrs: Record<string, string> = {}): UmInput {
  let el = document.createElement('um-input') as UmInput
  for (let [k, v] of Object.entries(attrs)) el.setAttribute(k, v)
  document.body.appendChild(el)
  return el
}

function cleanup(el: HTMLElement) { el.remove() }

describe('UmInput', () => {
  it('renders with default data attributes', () => {
    let el = create()
    let wrapper = el.querySelector('.input-wrapper')!
    expect(wrapper).toBeTruthy()
    expect(wrapper.getAttribute('data-label-placement')).toBe('inside')
    cleanup(el)
  })

  it('applies custom variant, color, size', () => {
    let el = create({ variant: 'bordered', color: 'primary', size: 'lg' })
    let wrapper = el.querySelector('.input-wrapper')!
    expect(wrapper.getAttribute('data-variant')).toBe('bordered')
    expect(wrapper.getAttribute('data-color')).toBe('primary')
    expect(wrapper.getAttribute('data-size')).toBe('lg')
    cleanup(el)
  })

  it('renders label outside when label-placement is outside', () => {
    let el = create({ 'label-placement': 'outside', label: 'Email' })
    let wrapper = el.querySelector('.input-wrapper')!
    // Label should be a direct child of wrapper, before main wrapper
    let label = wrapper.querySelector(':scope > .input-label')
    expect(label).toBeTruthy()
    expect(label!.textContent).toBe('Email')
    cleanup(el)
  })

  it('renders label inside field wrapper when placement is inside', () => {
    let el = create({ 'label-placement': 'inside', label: 'Name' })
    let fieldWrapper = el.querySelector('.input-field-wrapper')!
    let label = fieldWrapper.querySelector('.input-label')
    expect(label).toBeTruthy()
    expect(label!.textContent).toBe('Name')
    cleanup(el)
  })

  it('sets disabled data attribute', () => {
    let el = create({ disabled: '' })
    let wrapper = el.querySelector('.input-wrapper')!
    expect(wrapper.getAttribute('data-disabled')).toBe('true')
    let input = el.querySelector('input')!
    expect(input.disabled).toBe(true)
    cleanup(el)
  })

  it('sets required data attribute', () => {
    let el = create({ required: '' })
    let wrapper = el.querySelector('.input-wrapper')!
    expect(wrapper.getAttribute('data-required')).toBe('true')
    cleanup(el)
  })

  it('sets invalid state when error-message is provided', () => {
    let el = create({ 'error-message': 'Required field' })
    let wrapper = el.querySelector('.input-wrapper')!
    expect(wrapper.getAttribute('data-invalid')).toBe('true')
    let errorSpan = el.querySelector('.input-error')!
    expect(errorSpan.textContent).toBe('Required field')
    cleanup(el)
  })

  it('renders description text', () => {
    let el = create({ description: 'Enter your email' })
    let desc = el.querySelector('.input-description')!
    expect(desc.textContent).toBe('Enter your email')
    cleanup(el)
  })

  it('renders clear button by default', () => {
    let el = create()
    let clearBtn = el.querySelector('.input-clear-btn')
    expect(clearBtn).toBeTruthy()
    cleanup(el)
  })

  it('hides clear button when clearable=false', () => {
    let el = create({ clearable: 'false' })
    let clearBtn = el.querySelector('.input-clear-btn')
    expect(clearBtn).toBeNull()
    cleanup(el)
  })

  it('applies radius data attribute', () => {
    let el = create({ radius: 'full' })
    let wrapper = el.querySelector('.input-wrapper')!
    expect(wrapper.getAttribute('data-radius')).toBe('full')
    cleanup(el)
  })

  it('applies input type from attribute', () => {
    let el = create({ type: 'email' })
    let input = el.querySelector('input')!
    expect(input.type).toBe('email')
    cleanup(el)
  })

  it('dispatches um-input event on input', () => {
    let el = create()
    let received: string | null = null
    el.addEventListener('um-input', ((e: CustomEvent) => {
      received = e.detail.value
    }) as EventListener)
    let input = el.querySelector('input')!
    input.value = 'hello'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    expect(received).toBe('hello')
    cleanup(el)
  })
})
```

---

## Task 5: Implement UmModal + Slot Elements with Tests

**Files:**
- Create: `packages/core/src/elements/um-modal.ts`
- Create: `packages/core/src/elements/um-modal-header.ts`
- Create: `packages/core/src/elements/um-modal-body.ts`
- Create: `packages/core/src/elements/um-modal-footer.ts`
- Create: `packages/core/src/__tests__/um-modal.test.ts`

- [ ] **Step 1: Create `packages/core/src/elements/um-modal.ts`**

```ts
import type {
  ModalSize, ModalRadius, ModalPlacement,
  Shadow, ModalBackdrop, ModalScrollBehavior,
} from '../types'

const OBSERVED = [
  'size', 'radius', 'placement', 'shadow', 'backdrop',
  'scroll-behavior', 'dismissable', 'keyboard-dismiss-disabled',
  'hide-close-button', 'disable-animation', 'open',
] as const

let modalCounter = 0

export class UmModal extends HTMLElement {
  static observedAttributes = [...OBSERVED]

  #dialogEl: HTMLDialogElement | null = null
  #id: string

  constructor() {
    super()
    this.#id = `um-modal-${++modalCounter}`
  }

  get headerId(): string { return `${this.#id}-header` }
  get bodyId(): string { return `${this.#id}-body` }

  get open(): boolean { return this.hasAttribute('open') }
  set open(v: boolean) { v ? this.setAttribute('open', '') : this.removeAttribute('open') }

  get size(): ModalSize { return (this.getAttribute('size') as ModalSize) ?? 'md' }
  get radius(): ModalRadius { return (this.getAttribute('radius') as ModalRadius) ?? 'lg' }
  get placement(): ModalPlacement { return (this.getAttribute('placement') as ModalPlacement) ?? 'auto' }
  get shadow(): Shadow { return (this.getAttribute('shadow') as Shadow) ?? 'lg' }
  get backdrop(): ModalBackdrop { return (this.getAttribute('backdrop') as ModalBackdrop) ?? 'opaque' }
  get scrollBehavior(): ModalScrollBehavior { return (this.getAttribute('scroll-behavior') as ModalScrollBehavior) ?? 'normal' }
  get dismissable(): boolean { return this.getAttribute('dismissable') !== 'false' }
  get keyboardDismissDisabled(): boolean { return this.hasAttribute('keyboard-dismiss-disabled') }
  get hideCloseButton(): boolean { return this.hasAttribute('hide-close-button') }
  get disableAnimation(): boolean { return this.hasAttribute('disable-animation') }

  connectedCallback() {
    this.#render()
  }

  attributeChangedCallback(name: string) {
    if (!this.isConnected) return
    if (name === 'open') {
      this.#syncOpenState()
    } else {
      this.#render()
    }
  }

  #syncOpenState() {
    if (!this.#dialogEl) return
    if (this.open && !this.#dialogEl.open) {
      this.#dialogEl.showModal()
    } else if (!this.open && this.#dialogEl.open) {
      this.#dialogEl.close()
    }
  }

  #render() {
    // Collect children to move into dialog
    let children = Array.from(this.childNodes).filter(
      n => !(n instanceof HTMLDialogElement)
    )

    let dialog = document.createElement('dialog')
    dialog.className = 'modal'
    dialog.setAttribute('role', 'dialog')
    dialog.setAttribute('aria-modal', 'true')
    dialog.setAttribute('aria-labelledby', this.headerId)
    dialog.setAttribute('aria-describedby', this.bodyId)
    dialog.setAttribute('data-size', this.size)
    dialog.setAttribute('data-radius', this.radius)
    dialog.setAttribute('data-placement', this.placement)
    dialog.setAttribute('data-shadow', this.shadow)
    dialog.setAttribute('data-backdrop', this.backdrop)
    dialog.setAttribute('data-scroll-behavior', this.scrollBehavior)
    dialog.setAttribute('data-has-close-button', this.hideCloseButton ? 'false' : 'true')
    dialog.setAttribute('data-dismissable', this.dismissable ? 'true' : 'false')
    if (this.disableAnimation) dialog.setAttribute('data-disable-animation', '')

    // Close button
    if (!this.hideCloseButton) {
      let closeBtn = document.createElement('button')
      closeBtn.className = 'modal-close-btn'
      closeBtn.setAttribute('aria-label', 'Close')
      let svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
      svg.setAttribute('aria-hidden', 'true')
      svg.setAttribute('fill', 'none')
      svg.setAttribute('stroke', 'currentColor')
      svg.setAttribute('stroke-linecap', 'round')
      svg.setAttribute('stroke-linejoin', 'round')
      svg.setAttribute('stroke-width', '2')
      svg.setAttribute('viewBox', '0 0 24 24')
      let line1 = document.createElementNS('http://www.w3.org/2000/svg', 'line')
      line1.setAttribute('x1', '18')
      line1.setAttribute('x2', '6')
      line1.setAttribute('y1', '6')
      line1.setAttribute('y2', '18')
      let line2 = document.createElementNS('http://www.w3.org/2000/svg', 'line')
      line2.setAttribute('x1', '6')
      line2.setAttribute('x2', '18')
      line2.setAttribute('y1', '6')
      line2.setAttribute('y2', '18')
      svg.append(line1, line2)
      closeBtn.append(svg)
      closeBtn.addEventListener('click', () => {
        this.dispatchEvent(new CustomEvent('um-close', { bubbles: true }))
        this.open = false
      })
      dialog.append(closeBtn)
    }

    // Move children into dialog
    for (let child of children) dialog.append(child)

    // Backdrop click to dismiss
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog && this.dismissable) {
        this.dispatchEvent(new CustomEvent('um-close', { bubbles: true }))
        this.open = false
      }
    })

    // Escape key handling
    dialog.addEventListener('cancel', (e) => {
      e.preventDefault()
      if (!this.keyboardDismissDisabled) {
        this.dispatchEvent(new CustomEvent('um-close', { bubbles: true }))
        this.open = false
      }
    })

    this.replaceChildren(dialog)
    this.#dialogEl = dialog

    // Sync open state after render
    this.#syncOpenState()
  }
}
```

- [ ] **Step 2: Create `packages/core/src/elements/um-modal-header.ts`**

```ts
export class UmModalHeader extends HTMLElement {
  connectedCallback() {
    this.classList.add('modal-header')
    // Try to inherit ID from parent um-modal
    if (!this.id) {
      let modal = this.closest('um-modal')
      if (modal) {
        this.id = (modal as any).headerId ?? ''
      }
    }
  }
}
```

- [ ] **Step 3: Create `packages/core/src/elements/um-modal-body.ts`**

```ts
export class UmModalBody extends HTMLElement {
  connectedCallback() {
    this.classList.add('modal-body')
    if (!this.id) {
      let modal = this.closest('um-modal')
      if (modal) {
        this.id = (modal as any).bodyId ?? ''
      }
    }
  }
}
```

- [ ] **Step 4: Create `packages/core/src/elements/um-modal-footer.ts`**

```ts
export class UmModalFooter extends HTMLElement {
  connectedCallback() {
    this.classList.add('modal-footer')
  }
}
```

- [ ] **Step 5: Create `packages/core/src/register.ts`**

```ts
import { UmButton } from './elements/um-button'
import { UmButtonGroup } from './elements/um-button-group'
import { UmInput } from './elements/um-input'
import { UmModal } from './elements/um-modal'
import { UmModalHeader } from './elements/um-modal-header'
import { UmModalBody } from './elements/um-modal-body'
import { UmModalFooter } from './elements/um-modal-footer'

const elements: [string, CustomElementConstructor][] = [
  ['um-button', UmButton],
  ['um-button-group', UmButtonGroup],
  ['um-input', UmInput],
  ['um-modal', UmModal],
  ['um-modal-header', UmModalHeader],
  ['um-modal-body', UmModalBody],
  ['um-modal-footer', UmModalFooter],
]

export function registerAll() {
  for (let [name, ctor] of elements) {
    if (!customElements.get(name)) {
      customElements.define(name, ctor)
    }
  }
}
```

- [ ] **Step 6: Create `packages/core/src/__tests__/um-modal.test.ts`**

```ts
import { describe, it, expect, beforeAll, vi } from 'vitest'
import { UmModal } from '../elements/um-modal'
import { UmModalHeader } from '../elements/um-modal-header'
import { UmModalBody } from '../elements/um-modal-body'
import { UmModalFooter } from '../elements/um-modal-footer'

beforeAll(() => {
  if (!customElements.get('um-modal')) customElements.define('um-modal', UmModal)
  if (!customElements.get('um-modal-header')) customElements.define('um-modal-header', UmModalHeader)
  if (!customElements.get('um-modal-body')) customElements.define('um-modal-body', UmModalBody)
  if (!customElements.get('um-modal-footer')) customElements.define('um-modal-footer', UmModalFooter)
})

function create(attrs: Record<string, string> = {}): UmModal {
  let el = document.createElement('um-modal') as UmModal
  for (let [k, v] of Object.entries(attrs)) el.setAttribute(k, v)
  document.body.appendChild(el)
  return el
}

function cleanup(el: HTMLElement) { el.remove() }

describe('UmModal', () => {
  it('renders a dialog with default data attributes', () => {
    let el = create()
    let dialog = el.querySelector('dialog')!
    expect(dialog).toBeTruthy()
    expect(dialog.getAttribute('data-size')).toBe('md')
    expect(dialog.getAttribute('data-radius')).toBe('lg')
    expect(dialog.getAttribute('data-placement')).toBe('auto')
    expect(dialog.getAttribute('data-shadow')).toBe('lg')
    expect(dialog.getAttribute('data-backdrop')).toBe('opaque')
    expect(dialog.getAttribute('data-scroll-behavior')).toBe('normal')
    expect(dialog.getAttribute('data-dismissable')).toBe('true')
    expect(dialog.getAttribute('role')).toBe('dialog')
    expect(dialog.getAttribute('aria-modal')).toBe('true')
    cleanup(el)
  })

  it('applies custom setup attributes', () => {
    let el = create({
      size: 'lg',
      radius: 'sm',
      placement: 'top',
      shadow: 'none',
      backdrop: 'blur',
      'scroll-behavior': 'inside',
    })
    let dialog = el.querySelector('dialog')!
    expect(dialog.getAttribute('data-size')).toBe('lg')
    expect(dialog.getAttribute('data-radius')).toBe('sm')
    expect(dialog.getAttribute('data-placement')).toBe('top')
    expect(dialog.getAttribute('data-shadow')).toBe('none')
    expect(dialog.getAttribute('data-backdrop')).toBe('blur')
    expect(dialog.getAttribute('data-scroll-behavior')).toBe('inside')
    cleanup(el)
  })

  it('renders close button by default', () => {
    let el = create()
    let closeBtn = el.querySelector('.modal-close-btn')!
    expect(closeBtn).toBeTruthy()
    expect(closeBtn.getAttribute('aria-label')).toBe('Close')
    cleanup(el)
  })

  it('hides close button when configured', () => {
    let el = create({ 'hide-close-button': '' })
    let closeBtn = el.querySelector('.modal-close-btn')
    expect(closeBtn).toBeNull()
    let dialog = el.querySelector('dialog')!
    expect(dialog.getAttribute('data-has-close-button')).toBe('false')
    cleanup(el)
  })

  it('sets aria-labelledby and aria-describedby', () => {
    let el = create()
    let dialog = el.querySelector('dialog')!
    expect(dialog.getAttribute('aria-labelledby')).toMatch(/^um-modal-\d+-header$/)
    expect(dialog.getAttribute('aria-describedby')).toMatch(/^um-modal-\d+-body$/)
    cleanup(el)
  })

  it('applies disable-animation attribute', () => {
    let el = create({ 'disable-animation': '' })
    let dialog = el.querySelector('dialog')!
    expect(dialog.hasAttribute('data-disable-animation')).toBe(true)
    cleanup(el)
  })

  it('dispatches um-close event when close button clicked', () => {
    let el = create()
    let handler = vi.fn()
    el.addEventListener('um-close', handler)
    let closeBtn = el.querySelector('.modal-close-btn') as HTMLElement
    closeBtn.click()
    expect(handler).toHaveBeenCalledTimes(1)
    cleanup(el)
  })
})

describe('UmModalHeader', () => {
  it('applies modal-header class', () => {
    let el = document.createElement('um-modal-header') as UmModalHeader
    document.body.appendChild(el)
    expect(el.classList.contains('modal-header')).toBe(true)
    el.remove()
  })
})

describe('UmModalBody', () => {
  it('applies modal-body class', () => {
    let el = document.createElement('um-modal-body') as UmModalBody
    document.body.appendChild(el)
    expect(el.classList.contains('modal-body')).toBe(true)
    el.remove()
  })
})

describe('UmModalFooter', () => {
  it('applies modal-footer class', () => {
    let el = document.createElement('um-modal-footer') as UmModalFooter
    document.body.appendChild(el)
    expect(el.classList.contains('modal-footer')).toBe(true)
    el.remove()
  })
})
```

---

## Task 6: Build and Verify @umstack/core

**Files:**
- No new files

- [ ] **Step 1: Install dependencies**

```bash
cd packages/core && pnpm install
```

- [ ] **Step 2: Run tests**

```bash
cd packages/core && pnpm test
```

- [ ] **Step 3: Run typecheck**

```bash
cd packages/core && pnpm typecheck
```

- [ ] **Step 4: Run build**

```bash
cd packages/core && pnpm build
```

- [ ] **Step 5: Verify outputs exist**

```bash
ls packages/core/dist/core.js packages/core/dist/core.cjs packages/core/dist/core.css packages/core/dist/index.d.ts
```

---

## Task 7: Create @umstack/react Adapter

**Files:**
- Create: `packages/react/package.json`
- Create: `packages/react/tsconfig.json`
- Create: `packages/react/src/index.ts`
- Create: `packages/react/src/UmButton.tsx`
- Create: `packages/react/src/UmButtonGroup.tsx`
- Create: `packages/react/src/UmInput.tsx`
- Create: `packages/react/src/UmModal.tsx`
- Create: `packages/react/vite.config.ts`

- [ ] **Step 1: Create `packages/react/package.json`**

```json
{
  "name": "@umstack/react",
  "version": "0.1.0",
  "description": "React 19 adapter for @umstack/core Web Components",
  "license": "MIT",
  "type": "module",
  "main": "./dist/react.cjs",
  "module": "./dist/react.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "import": "./dist/react.js",
      "require": "./dist/react.cjs",
      "types": "./dist/index.d.ts"
    }
  },
  "files": ["dist"],
  "scripts": {
    "build": "vite build",
    "typecheck": "tsc --noEmit"
  },
  "peerDependencies": {
    "@umstack/core": "workspace:*",
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@umstack/core": "workspace:*",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "typescript": "^5.7.0",
    "vite": "^8.0.8"
  }
}
```

- [ ] **Step 2: Create `packages/react/tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "skipLibCheck": true,
    "declaration": true,
    "declarationDir": "./dist",
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src"]
}
```

- [ ] **Step 3: Create `packages/react/vite.config.ts`**

```ts
import { resolve } from 'node:path'
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    lib: {
      entry: resolve(import.meta.dirname, 'src/index.ts'),
      formats: ['es', 'cjs'],
      fileName: 'react',
    },
    rolldownOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime', /^@umstack\//],
    },
  },
})
```

- [ ] **Step 4: Create `packages/react/src/UmButton.tsx`**

```tsx
import { useEffect, useRef, type ReactNode } from 'react'
import type { ButtonVariant, SemanticColor, Size, Radius } from '@umstack/core'

export interface UmButtonProps {
  variant?: ButtonVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  type?: 'button' | 'submit' | 'reset'
  href?: string
  name?: string
  value?: string
  form?: string
  title?: string
  disabled?: boolean
  loading?: boolean
  fullWidth?: boolean
  iconOnly?: boolean
  disableAnimation?: boolean
  spinnerPlacement?: 'start' | 'end'
  onClick?: (e: Event) => void
  children?: ReactNode
}

export function UmButton({
  variant, color, size, radius, type, href, name, value, form, title,
  disabled, loading, fullWidth, iconOnly, disableAnimation, spinnerPlacement,
  onClick, children,
}: UmButtonProps) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    let el = ref.current
    if (!el || !onClick) return
    let inner = el.querySelector('button, a')
    if (!inner) return
    inner.addEventListener('click', onClick)
    return () => inner.removeEventListener('click', onClick)
  }, [onClick])

  return (
    <um-button
      ref={ref}
      variant={variant}
      color={color}
      size={size}
      radius={radius}
      type={type}
      href={href}
      name={name}
      value={value}
      form={form}
      title={title}
      disabled={disabled ? '' : undefined}
      loading={loading ? '' : undefined}
      full-width={fullWidth ? '' : undefined}
      icon-only={iconOnly ? '' : undefined}
      disable-animation={disableAnimation ? '' : undefined}
      spinner-placement={spinnerPlacement}
    >
      {children}
    </um-button>
  )
}
```

- [ ] **Step 5: Create `packages/react/src/UmButtonGroup.tsx`**

```tsx
import type { ReactNode } from 'react'
import type { ButtonVariant, SemanticColor, Size } from '@umstack/core'

export interface UmButtonGroupProps {
  variant?: ButtonVariant
  color?: SemanticColor
  size?: Size
  fullWidth?: boolean
  children?: ReactNode
}

export function UmButtonGroup({
  variant, color, size, fullWidth, children,
}: UmButtonGroupProps) {
  return (
    <um-button-group
      variant={variant}
      color={color}
      size={size}
      full-width={fullWidth ? '' : undefined}
    >
      {children}
    </um-button-group>
  )
}
```

- [ ] **Step 6: Create `packages/react/src/UmInput.tsx`**

```tsx
import { useEffect, useRef, type ReactNode } from 'react'
import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement } from '@umstack/core'

export interface UmInputProps {
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  type?: string
  name?: string
  value?: string
  placeholder?: string
  label?: string
  description?: string
  errorMessage?: string
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  clearable?: boolean
  autocomplete?: string
  minLength?: number
  maxLength?: number
  min?: number | string
  max?: number | string
  step?: number | string
  pattern?: string
  onValueChange?: (value: string) => void
  startContent?: ReactNode
  endContent?: ReactNode
}

export function UmInput({
  variant, color, size, radius, labelPlacement, type,
  name, value, placeholder, label, description, errorMessage,
  disabled, readOnly, required, clearable, autocomplete,
  minLength, maxLength, min, max, step, pattern,
  onValueChange, startContent, endContent,
}: UmInputProps) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    let el = ref.current
    if (!el || !onValueChange) return
    let handler = (e: Event) => {
      onValueChange((e as CustomEvent).detail.value)
    }
    el.addEventListener('um-input', handler)
    return () => el.removeEventListener('um-input', handler)
  }, [onValueChange])

  return (
    <um-input
      ref={ref}
      variant={variant}
      color={color}
      size={size}
      radius={radius}
      label-placement={labelPlacement}
      type={type}
      name={name}
      value={value}
      placeholder={placeholder}
      label={label}
      description={description}
      error-message={errorMessage}
      disabled={disabled ? '' : undefined}
      readonly={readOnly ? '' : undefined}
      required={required ? '' : undefined}
      clearable={clearable === false ? 'false' : undefined}
      autocomplete={autocomplete}
      minlength={minLength?.toString()}
      maxlength={maxLength?.toString()}
      min={min?.toString()}
      max={max?.toString()}
      step={step?.toString()}
      pattern={pattern}
    >
      {startContent && <span slot="start">{startContent}</span>}
      {endContent && <span slot="end">{endContent}</span>}
    </um-input>
  )
}
```

- [ ] **Step 7: Create `packages/react/src/UmModal.tsx`**

```tsx
import { useEffect, useRef, type ReactNode } from 'react'
import type {
  ModalSize, ModalRadius, ModalPlacement,
  Shadow, ModalBackdrop, ModalScrollBehavior,
} from '@umstack/core'

export interface UmModalProps {
  open?: boolean
  size?: ModalSize
  radius?: ModalRadius
  placement?: ModalPlacement
  shadow?: Shadow
  backdrop?: ModalBackdrop
  scrollBehavior?: ModalScrollBehavior
  dismissable?: boolean
  keyboardDismissDisabled?: boolean
  hideCloseButton?: boolean
  disableAnimation?: boolean
  onOpenChange?: (open: boolean) => void
  children?: ReactNode
}

export function UmModal({
  open, size, radius, placement, shadow, backdrop,
  scrollBehavior, dismissable, keyboardDismissDisabled,
  hideCloseButton, disableAnimation, onOpenChange, children,
}: UmModalProps) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    let el = ref.current
    if (!el || !onOpenChange) return
    let handler = () => onOpenChange(false)
    el.addEventListener('um-close', handler)
    return () => el.removeEventListener('um-close', handler)
  }, [onOpenChange])

  return (
    <um-modal
      ref={ref}
      open={open ? '' : undefined}
      size={size}
      radius={radius}
      placement={placement}
      shadow={shadow}
      backdrop={backdrop}
      scroll-behavior={scrollBehavior}
      dismissable={dismissable === false ? 'false' : undefined}
      keyboard-dismiss-disabled={keyboardDismissDisabled ? '' : undefined}
      hide-close-button={hideCloseButton ? '' : undefined}
      disable-animation={disableAnimation ? '' : undefined}
    >
      {children}
    </um-modal>
  )
}

export interface UmModalSlotProps {
  id?: string
  className?: string
  children?: ReactNode
}

export function UmModalHeader({ id, className, children }: UmModalSlotProps) {
  return <um-modal-header id={id} class={className}>{children}</um-modal-header>
}

export function UmModalBody({ id, className, children }: UmModalSlotProps) {
  return <um-modal-body id={id} class={className}>{children}</um-modal-body>
}

export function UmModalFooter({ className, children }: Omit<UmModalSlotProps, 'id'>) {
  return <um-modal-footer class={className}>{children}</um-modal-footer>
}
```

- [ ] **Step 8: Create `packages/react/src/index.ts`**

```ts
// Auto-register core custom elements
import { registerAll } from '@umstack/core'
registerAll()

export { UmButton } from './UmButton'
export type { UmButtonProps } from './UmButton'

export { UmButtonGroup } from './UmButtonGroup'
export type { UmButtonGroupProps } from './UmButtonGroup'

export { UmInput } from './UmInput'
export type { UmInputProps } from './UmInput'

export { UmModal, UmModalHeader, UmModalBody, UmModalFooter } from './UmModal'
export type { UmModalProps, UmModalSlotProps } from './UmModal'

// Re-export types from core
export type {
  ButtonVariant, InputVariant, SemanticColor, Size, Radius,
  Shadow, LabelPlacement, ModalSize, ModalRadius, ModalPlacement,
  ModalBackdrop, ModalScrollBehavior,
} from '@umstack/core'
```

---

## Task 8: Create @umstack/vue Adapter

**Files:**
- Create: `packages/vue/package.json`
- Create: `packages/vue/tsconfig.json`
- Create: `packages/vue/vite.config.ts`
- Create: `packages/vue/src/index.ts`
- Create: `packages/vue/src/UmButton.vue`
- Create: `packages/vue/src/UmButtonGroup.vue`
- Create: `packages/vue/src/UmInput.vue`
- Create: `packages/vue/src/UmModal.vue`
- Create: `packages/vue/src/UmModalHeader.vue`
- Create: `packages/vue/src/UmModalBody.vue`
- Create: `packages/vue/src/UmModalFooter.vue`

- [ ] **Step 1: Create `packages/vue/package.json`**

```json
{
  "name": "@umstack/vue",
  "version": "0.1.0",
  "description": "Vue 3.5 adapter for @umstack/core Web Components",
  "license": "MIT",
  "type": "module",
  "main": "./dist/vue.cjs",
  "module": "./dist/vue.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "import": "./dist/vue.js",
      "require": "./dist/vue.cjs",
      "types": "./dist/index.d.ts"
    }
  },
  "files": ["dist"],
  "scripts": {
    "build": "vite build",
    "typecheck": "vue-tsc --noEmit"
  },
  "peerDependencies": {
    "@umstack/core": "workspace:*",
    "vue": "^3.5.0"
  },
  "devDependencies": {
    "@umstack/core": "workspace:*",
    "@vitejs/plugin-vue": "^5.0.0",
    "typescript": "^5.7.0",
    "vite": "^8.0.8",
    "vue": "^3.5.0",
    "vue-tsc": "^2.0.0"
  }
}
```

- [ ] **Step 2: Create `packages/vue/tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "preserve",
    "strict": true,
    "skipLibCheck": true,
    "declaration": true,
    "declarationDir": "./dist",
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src"],
  "vueCompilerOptions": {
    "nativeTags": ["um-button", "um-button-group", "um-input", "um-modal", "um-modal-header", "um-modal-body", "um-modal-footer"]
  }
}
```

- [ ] **Step 3: Create `packages/vue/vite.config.ts`**

```ts
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [
    vue({
      template: {
        compilerOptions: {
          isCustomElement: (tag) => tag.startsWith('um-'),
        },
      },
    }),
  ],
  build: {
    lib: {
      entry: resolve(import.meta.dirname, 'src/index.ts'),
      formats: ['es', 'cjs'],
      fileName: 'vue',
    },
    rolldownOptions: {
      external: ['vue', /^@umstack\//],
    },
  },
})
```

- [ ] **Step 4: Create `packages/vue/src/UmButton.vue`**

```vue
<script setup lang="ts">
import type { ButtonVariant, SemanticColor, Size, Radius } from '@umstack/core'

defineProps<{
  variant?: ButtonVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  type?: 'button' | 'submit' | 'reset'
  href?: string
  name?: string
  value?: string
  form?: string
  title?: string
  disabled?: boolean
  loading?: boolean
  fullWidth?: boolean
  iconOnly?: boolean
  disableAnimation?: boolean
  spinnerPlacement?: 'start' | 'end'
}>()
</script>

<template>
  <um-button
    :variant="variant"
    :color="color"
    :size="size"
    :radius="radius"
    :type="type"
    :href="href"
    :name="name"
    :value="value"
    :form="form"
    :title="title"
    :disabled="disabled ? '' : undefined"
    :loading="loading ? '' : undefined"
    :full-width="fullWidth ? '' : undefined"
    :icon-only="iconOnly ? '' : undefined"
    :disable-animation="disableAnimation ? '' : undefined"
    :spinner-placement="spinnerPlacement"
  >
    <slot />
  </um-button>
</template>
```

- [ ] **Step 5: Create `packages/vue/src/UmButtonGroup.vue`**

```vue
<script setup lang="ts">
import type { ButtonVariant, SemanticColor, Size } from '@umstack/core'

defineProps<{
  variant?: ButtonVariant
  color?: SemanticColor
  size?: Size
  fullWidth?: boolean
}>()
</script>

<template>
  <um-button-group
    :variant="variant"
    :color="color"
    :size="size"
    :full-width="fullWidth ? '' : undefined"
  >
    <slot />
  </um-button-group>
</template>
```

- [ ] **Step 6: Create `packages/vue/src/UmInput.vue`**

```vue
<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement } from '@umstack/core'

const props = defineProps<{
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  type?: string
  name?: string
  placeholder?: string
  label?: string
  description?: string
  errorMessage?: string
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  clearable?: boolean
  autocomplete?: string
  minLength?: number
  maxLength?: number
  min?: number | string
  max?: number | string
  step?: number | string
  pattern?: string
}>()

const modelValue = defineModel<string>()
const elRef = ref<HTMLElement | null>(null)

function onUmInput(e: Event) {
  modelValue.value = (e as CustomEvent).detail.value
}

onMounted(() => {
  elRef.value?.addEventListener('um-input', onUmInput)
})

onBeforeUnmount(() => {
  elRef.value?.removeEventListener('um-input', onUmInput)
})
</script>

<template>
  <um-input
    ref="elRef"
    :variant="variant"
    :color="color"
    :size="size"
    :radius="radius"
    :label-placement="labelPlacement"
    :type="type"
    :name="name"
    :value="modelValue"
    :placeholder="placeholder"
    :label="label"
    :description="description"
    :error-message="errorMessage"
    :disabled="disabled ? '' : undefined"
    :readonly="readOnly ? '' : undefined"
    :required="required ? '' : undefined"
    :clearable="clearable === false ? 'false' : undefined"
    :autocomplete="autocomplete"
    :minlength="minLength?.toString()"
    :maxlength="maxLength?.toString()"
    :min="min?.toString()"
    :max="max?.toString()"
    :step="step?.toString()"
    :pattern="pattern"
  >
    <slot name="start" />
    <slot name="end" />
  </um-input>
</template>
```

- [ ] **Step 7: Create `packages/vue/src/UmModal.vue`**

```vue
<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import type {
  ModalSize, ModalRadius, ModalPlacement,
  Shadow, ModalBackdrop, ModalScrollBehavior,
} from '@umstack/core'

const props = defineProps<{
  open?: boolean
  size?: ModalSize
  radius?: ModalRadius
  placement?: ModalPlacement
  shadow?: Shadow
  backdrop?: ModalBackdrop
  scrollBehavior?: ModalScrollBehavior
  dismissable?: boolean
  keyboardDismissDisabled?: boolean
  hideCloseButton?: boolean
  disableAnimation?: boolean
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
}>()

const elRef = ref<HTMLElement | null>(null)

function onClose() {
  emit('update:open', false)
}

onMounted(() => {
  elRef.value?.addEventListener('um-close', onClose)
})

onBeforeUnmount(() => {
  elRef.value?.removeEventListener('um-close', onClose)
})
</script>

<template>
  <um-modal
    ref="elRef"
    :open="open ? '' : undefined"
    :size="size"
    :radius="radius"
    :placement="placement"
    :shadow="shadow"
    :backdrop="backdrop"
    :scroll-behavior="scrollBehavior"
    :dismissable="dismissable === false ? 'false' : undefined"
    :keyboard-dismiss-disabled="keyboardDismissDisabled ? '' : undefined"
    :hide-close-button="hideCloseButton ? '' : undefined"
    :disable-animation="disableAnimation ? '' : undefined"
  >
    <slot />
  </um-modal>
</template>
```

- [ ] **Step 8: Create `packages/vue/src/UmModalHeader.vue`**

```vue
<template>
  <um-modal-header><slot /></um-modal-header>
</template>
```

- [ ] **Step 9: Create `packages/vue/src/UmModalBody.vue`**

```vue
<template>
  <um-modal-body><slot /></um-modal-body>
</template>
```

- [ ] **Step 10: Create `packages/vue/src/UmModalFooter.vue`**

```vue
<template>
  <um-modal-footer><slot /></um-modal-footer>
</template>
```

- [ ] **Step 11: Create `packages/vue/src/index.ts`**

```ts
import { registerAll } from '@umstack/core'
registerAll()

export { default as UmButton } from './UmButton.vue'
export { default as UmButtonGroup } from './UmButtonGroup.vue'
export { default as UmInput } from './UmInput.vue'
export { default as UmModal } from './UmModal.vue'
export { default as UmModalHeader } from './UmModalHeader.vue'
export { default as UmModalBody } from './UmModalBody.vue'
export { default as UmModalFooter } from './UmModalFooter.vue'

export type {
  ButtonVariant, InputVariant, SemanticColor, Size, Radius,
  Shadow, LabelPlacement, ModalSize, ModalRadius, ModalPlacement,
  ModalBackdrop, ModalScrollBehavior,
} from '@umstack/core'
```

---

## Task 9: Create @umstack/angular Adapter

**Files:**
- Create: `packages/angular/package.json`
- Create: `packages/angular/tsconfig.json`
- Create: `packages/angular/src/index.ts`
- Create: `packages/angular/src/um-button.component.ts`
- Create: `packages/angular/src/um-button-group.component.ts`
- Create: `packages/angular/src/um-input.component.ts`
- Create: `packages/angular/src/um-modal.component.ts`
- Create: `packages/angular/ng-package.json`

- [ ] **Step 1: Create `packages/angular/package.json`**

```json
{
  "name": "@umstack/angular",
  "version": "0.1.0",
  "description": "Angular 19 adapter for @umstack/core Web Components",
  "license": "MIT",
  "type": "module",
  "peerDependencies": {
    "@angular/core": "^19.0.0",
    "@angular/common": "^19.0.0",
    "@umstack/core": "workspace:*"
  },
  "devDependencies": {
    "@angular/core": "^19.0.0",
    "@angular/common": "^19.0.0",
    "@angular/compiler": "^19.0.0",
    "@angular/compiler-cli": "^19.0.0",
    "@umstack/core": "workspace:*",
    "ng-packagr": "^19.0.0",
    "typescript": "^5.7.0"
  },
  "scripts": {
    "build": "ng-packagr -p ng-package.json",
    "typecheck": "tsc --noEmit"
  }
}
```

- [ ] **Step 2: Create `packages/angular/tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ES2022",
    "moduleResolution": "bundler",
    "strict": true,
    "skipLibCheck": true,
    "declaration": true,
    "experimentalDecorators": true,
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src"],
  "angularCompilerOptions": {
    "strictInjectionParameters": true,
    "strictInputAccessModifiers": true,
    "strictTemplates": true
  }
}
```

- [ ] **Step 3: Create `packages/angular/ng-package.json`**

```json
{
  "$schema": "../../node_modules/ng-packagr/ng-package.schema.json",
  "dest": "dist",
  "lib": {
    "entryFile": "src/index.ts"
  }
}
```

- [ ] **Step 4: Create `packages/angular/src/um-button.component.ts`**

```ts
import { Component, CUSTOM_ELEMENTS_SCHEMA, input, output } from '@angular/core'
import type { ButtonVariant, SemanticColor, Size, Radius } from '@umstack/core'

@Component({
  selector: 'umstack-button',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <um-button
      [attr.variant]="variant()"
      [attr.color]="color()"
      [attr.size]="size()"
      [attr.radius]="radius()"
      [attr.type]="type()"
      [attr.href]="href()"
      [attr.name]="name()"
      [attr.value]="value()"
      [attr.form]="form()"
      [attr.title]="btnTitle()"
      [attr.disabled]="disabled() ? '' : null"
      [attr.loading]="loading() ? '' : null"
      [attr.full-width]="fullWidth() ? '' : null"
      [attr.icon-only]="iconOnly() ? '' : null"
      [attr.disable-animation]="disableAnimation() ? '' : null"
      [attr.spinner-placement]="spinnerPlacement()"
    >
      <ng-content />
    </um-button>
  `,
})
export class UmButtonComponent {
  variant = input<ButtonVariant>('flat')
  color = input<SemanticColor>('default')
  size = input<Size>('md')
  radius = input<Radius | undefined>(undefined)
  type = input<'button' | 'submit' | 'reset'>('button')
  href = input<string | undefined>(undefined)
  name = input<string | undefined>(undefined)
  value = input<string | undefined>(undefined)
  form = input<string | undefined>(undefined)
  btnTitle = input<string | undefined>(undefined)
  disabled = input<boolean>(false)
  loading = input<boolean>(false)
  fullWidth = input<boolean>(false)
  iconOnly = input<boolean>(false)
  disableAnimation = input<boolean>(false)
  spinnerPlacement = input<'start' | 'end'>('start')
}
```

- [ ] **Step 5: Create `packages/angular/src/um-button-group.component.ts`**

```ts
import { Component, CUSTOM_ELEMENTS_SCHEMA, input } from '@angular/core'
import type { ButtonVariant, SemanticColor, Size } from '@umstack/core'

@Component({
  selector: 'umstack-button-group',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <um-button-group
      [attr.variant]="variant()"
      [attr.color]="color()"
      [attr.size]="size()"
      [attr.full-width]="fullWidth() ? '' : null"
    >
      <ng-content />
    </um-button-group>
  `,
})
export class UmButtonGroupComponent {
  variant = input<ButtonVariant | undefined>(undefined)
  color = input<SemanticColor | undefined>(undefined)
  size = input<Size | undefined>(undefined)
  fullWidth = input<boolean>(false)
}
```

- [ ] **Step 6: Create `packages/angular/src/um-input.component.ts`**

```ts
import {
  Component, CUSTOM_ELEMENTS_SCHEMA,
  input, output, ElementRef, viewChild, afterNextRender,
} from '@angular/core'
import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement } from '@umstack/core'

@Component({
  selector: 'umstack-input',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <um-input
      #umInput
      [attr.variant]="variant()"
      [attr.color]="color()"
      [attr.size]="size()"
      [attr.radius]="radius()"
      [attr.label-placement]="labelPlacement()"
      [attr.type]="type()"
      [attr.name]="name()"
      [attr.value]="value()"
      [attr.placeholder]="placeholder()"
      [attr.label]="label()"
      [attr.description]="description()"
      [attr.error-message]="errorMessage()"
      [attr.disabled]="disabled() ? '' : null"
      [attr.readonly]="readOnly() ? '' : null"
      [attr.required]="required() ? '' : null"
      [attr.clearable]="clearable() === false ? 'false' : null"
      [attr.autocomplete]="autocomplete()"
    >
      <ng-content select="[slot=start]" />
      <ng-content select="[slot=end]" />
    </um-input>
  `,
})
export class UmInputComponent {
  variant = input<InputVariant | undefined>(undefined)
  color = input<SemanticColor | undefined>(undefined)
  size = input<Size | undefined>(undefined)
  radius = input<Radius | undefined>(undefined)
  labelPlacement = input<LabelPlacement>('inside')
  type = input<string>('text')
  name = input<string | undefined>(undefined)
  value = input<string | undefined>(undefined)
  placeholder = input<string | undefined>(undefined)
  label = input<string | undefined>(undefined)
  description = input<string | undefined>(undefined)
  errorMessage = input<string | undefined>(undefined)
  disabled = input<boolean>(false)
  readOnly = input<boolean>(false)
  required = input<boolean>(false)
  clearable = input<boolean>(true)
  autocomplete = input<string>('off')

  valueChange = output<string>()

  private umInput = viewChild<ElementRef<HTMLElement>>('umInput')

  constructor() {
    afterNextRender(() => {
      let el = this.umInput()?.nativeElement
      if (!el) return
      el.addEventListener('um-input', (e: Event) => {
        this.valueChange.emit((e as CustomEvent).detail.value)
      })
    })
  }
}
```

- [ ] **Step 7: Create `packages/angular/src/um-modal.component.ts`**

```ts
import {
  Component, CUSTOM_ELEMENTS_SCHEMA,
  input, output, ElementRef, viewChild, afterNextRender,
} from '@angular/core'
import type {
  ModalSize, ModalRadius, ModalPlacement,
  Shadow, ModalBackdrop, ModalScrollBehavior,
} from '@umstack/core'

@Component({
  selector: 'umstack-modal',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <um-modal
      #umModal
      [attr.open]="open() ? '' : null"
      [attr.size]="size()"
      [attr.radius]="radius()"
      [attr.placement]="placement()"
      [attr.shadow]="shadow()"
      [attr.backdrop]="backdrop()"
      [attr.scroll-behavior]="scrollBehavior()"
      [attr.dismissable]="dismissable() === false ? 'false' : null"
      [attr.keyboard-dismiss-disabled]="keyboardDismissDisabled() ? '' : null"
      [attr.hide-close-button]="hideCloseButton() ? '' : null"
      [attr.disable-animation]="disableAnimation() ? '' : null"
    >
      <ng-content />
    </um-modal>
  `,
})
export class UmModalComponent {
  open = input<boolean>(false)
  size = input<ModalSize>('md')
  radius = input<ModalRadius>('lg')
  placement = input<ModalPlacement>('auto')
  shadow = input<Shadow>('lg')
  backdrop = input<ModalBackdrop>('opaque')
  scrollBehavior = input<ModalScrollBehavior>('normal')
  dismissable = input<boolean>(true)
  keyboardDismissDisabled = input<boolean>(false)
  hideCloseButton = input<boolean>(false)
  disableAnimation = input<boolean>(false)

  openChange = output<boolean>()

  private umModal = viewChild<ElementRef<HTMLElement>>('umModal')

  constructor() {
    afterNextRender(() => {
      let el = this.umModal()?.nativeElement
      if (!el) return
      el.addEventListener('um-close', () => {
        this.openChange.emit(false)
      })
    })
  }
}

@Component({
  selector: 'umstack-modal-header',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<um-modal-header><ng-content /></um-modal-header>`,
})
export class UmModalHeaderComponent {}

@Component({
  selector: 'umstack-modal-body',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<um-modal-body><ng-content /></um-modal-body>`,
})
export class UmModalBodyComponent {}

@Component({
  selector: 'umstack-modal-footer',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<um-modal-footer><ng-content /></um-modal-footer>`,
})
export class UmModalFooterComponent {}
```

- [ ] **Step 8: Create `packages/angular/src/index.ts`**

```ts
import { registerAll } from '@umstack/core'
registerAll()

export { UmButtonComponent } from './um-button.component'
export { UmButtonGroupComponent } from './um-button-group.component'
export { UmInputComponent } from './um-input.component'
export {
  UmModalComponent,
  UmModalHeaderComponent,
  UmModalBodyComponent,
  UmModalFooterComponent,
} from './um-modal.component'

export type {
  ButtonVariant, InputVariant, SemanticColor, Size, Radius,
  Shadow, LabelPlacement, ModalSize, ModalRadius, ModalPlacement,
  ModalBackdrop, ModalScrollBehavior,
} from '@umstack/core'
```

---

## Task 10: Create @umstack/solid Adapter

**Files:**
- Create: `packages/solid/package.json`
- Create: `packages/solid/tsconfig.json`
- Create: `packages/solid/vite.config.ts`
- Create: `packages/solid/src/index.tsx`
- Create: `packages/solid/src/UmButton.tsx`
- Create: `packages/solid/src/UmButtonGroup.tsx`
- Create: `packages/solid/src/UmInput.tsx`
- Create: `packages/solid/src/UmModal.tsx`

- [ ] **Step 1: Create `packages/solid/package.json`**

```json
{
  "name": "@umstack/solid",
  "version": "0.1.0",
  "description": "SolidJS 1.9 adapter for @umstack/core Web Components",
  "license": "MIT",
  "type": "module",
  "main": "./dist/solid.cjs",
  "module": "./dist/solid.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "import": "./dist/solid.js",
      "require": "./dist/solid.cjs",
      "types": "./dist/index.d.ts"
    }
  },
  "files": ["dist"],
  "scripts": {
    "build": "vite build",
    "typecheck": "tsc --noEmit"
  },
  "peerDependencies": {
    "@umstack/core": "workspace:*",
    "solid-js": "^1.9.0"
  },
  "devDependencies": {
    "@umstack/core": "workspace:*",
    "solid-js": "^1.9.0",
    "vite": "^8.0.8",
    "vite-plugin-solid": "^2.11.0",
    "typescript": "^5.7.0"
  }
}
```

- [ ] **Step 2: Create `packages/solid/tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "preserve",
    "jsxImportSource": "solid-js",
    "strict": true,
    "skipLibCheck": true,
    "declaration": true,
    "declarationDir": "./dist",
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src"]
}
```

- [ ] **Step 3: Create `packages/solid/vite.config.ts`**

```ts
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import solidPlugin from 'vite-plugin-solid'

export default defineConfig({
  plugins: [solidPlugin()],
  build: {
    lib: {
      entry: resolve(import.meta.dirname, 'src/index.tsx'),
      formats: ['es', 'cjs'],
      fileName: 'solid',
    },
    rolldownOptions: {
      external: ['solid-js', 'solid-js/web', /^@umstack\//],
    },
  },
})
```

- [ ] **Step 4: Create `packages/solid/src/UmButton.tsx`**

```tsx
import { splitProps, onMount, type JSX, type ParentProps } from 'solid-js'
import type { ButtonVariant, SemanticColor, Size, Radius } from '@umstack/core'

export interface UmButtonProps extends ParentProps {
  variant?: ButtonVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  type?: 'button' | 'submit' | 'reset'
  href?: string
  name?: string
  value?: string
  form?: string
  title?: string
  disabled?: boolean
  loading?: boolean
  fullWidth?: boolean
  iconOnly?: boolean
  disableAnimation?: boolean
  spinnerPlacement?: 'start' | 'end'
  onClick?: (e: Event) => void
}

export function UmButton(props: UmButtonProps) {
  let elRef!: HTMLElement
  const [local, rest] = splitProps(props, [
    'variant', 'color', 'size', 'radius', 'type', 'href', 'name', 'value',
    'form', 'title', 'disabled', 'loading', 'fullWidth', 'iconOnly',
    'disableAnimation', 'spinnerPlacement', 'onClick', 'children',
  ])

  onMount(() => {
    if (local.onClick) {
      let inner = elRef.querySelector('button, a')
      if (inner) inner.addEventListener('click', local.onClick)
    }
  })

  return (
    <um-button
      ref={elRef}
      attr:variant={local.variant}
      attr:color={local.color}
      attr:size={local.size}
      attr:radius={local.radius}
      attr:type={local.type}
      attr:href={local.href}
      attr:name={local.name}
      attr:value={local.value}
      attr:form={local.form}
      attr:title={local.title}
      attr:disabled={local.disabled ? '' : undefined}
      attr:loading={local.loading ? '' : undefined}
      attr:full-width={local.fullWidth ? '' : undefined}
      attr:icon-only={local.iconOnly ? '' : undefined}
      attr:disable-animation={local.disableAnimation ? '' : undefined}
      attr:spinner-placement={local.spinnerPlacement}
    >
      {local.children}
    </um-button>
  )
}
```

- [ ] **Step 5: Create `packages/solid/src/UmButtonGroup.tsx`**

```tsx
import { splitProps, type ParentProps } from 'solid-js'
import type { ButtonVariant, SemanticColor, Size } from '@umstack/core'

export interface UmButtonGroupProps extends ParentProps {
  variant?: ButtonVariant
  color?: SemanticColor
  size?: Size
  fullWidth?: boolean
}

export function UmButtonGroup(props: UmButtonGroupProps) {
  const [local] = splitProps(props, ['variant', 'color', 'size', 'fullWidth', 'children'])

  return (
    <um-button-group
      attr:variant={local.variant}
      attr:color={local.color}
      attr:size={local.size}
      attr:full-width={local.fullWidth ? '' : undefined}
    >
      {local.children}
    </um-button-group>
  )
}
```

- [ ] **Step 6: Create `packages/solid/src/UmInput.tsx`**

```tsx
import { splitProps, onMount, type ParentProps } from 'solid-js'
import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement } from '@umstack/core'

export interface UmInputProps extends ParentProps {
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  type?: string
  name?: string
  value?: string
  placeholder?: string
  label?: string
  description?: string
  errorMessage?: string
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  clearable?: boolean
  autocomplete?: string
  onValueChange?: (value: string) => void
}

export function UmInput(props: UmInputProps) {
  let elRef!: HTMLElement
  const [local] = splitProps(props, [
    'variant', 'color', 'size', 'radius', 'labelPlacement', 'type',
    'name', 'value', 'placeholder', 'label', 'description', 'errorMessage',
    'disabled', 'readOnly', 'required', 'clearable', 'autocomplete',
    'onValueChange', 'children',
  ])

  onMount(() => {
    if (local.onValueChange) {
      elRef.addEventListener('um-input', (e: Event) => {
        local.onValueChange!((e as CustomEvent).detail.value)
      })
    }
  })

  return (
    <um-input
      ref={elRef}
      attr:variant={local.variant}
      attr:color={local.color}
      attr:size={local.size}
      attr:radius={local.radius}
      attr:label-placement={local.labelPlacement}
      attr:type={local.type}
      attr:name={local.name}
      attr:value={local.value}
      attr:placeholder={local.placeholder}
      attr:label={local.label}
      attr:description={local.description}
      attr:error-message={local.errorMessage}
      attr:disabled={local.disabled ? '' : undefined}
      attr:readonly={local.readOnly ? '' : undefined}
      attr:required={local.required ? '' : undefined}
      attr:clearable={local.clearable === false ? 'false' : undefined}
      attr:autocomplete={local.autocomplete}
    >
      {local.children}
    </um-input>
  )
}
```

- [ ] **Step 7: Create `packages/solid/src/UmModal.tsx`**

```tsx
import { splitProps, onMount, type ParentProps } from 'solid-js'
import type {
  ModalSize, ModalRadius, ModalPlacement,
  Shadow, ModalBackdrop, ModalScrollBehavior,
} from '@umstack/core'

export interface UmModalProps extends ParentProps {
  open?: boolean
  size?: ModalSize
  radius?: ModalRadius
  placement?: ModalPlacement
  shadow?: Shadow
  backdrop?: ModalBackdrop
  scrollBehavior?: ModalScrollBehavior
  dismissable?: boolean
  keyboardDismissDisabled?: boolean
  hideCloseButton?: boolean
  disableAnimation?: boolean
  onOpenChange?: (open: boolean) => void
}

export function UmModal(props: UmModalProps) {
  let elRef!: HTMLElement
  const [local] = splitProps(props, [
    'open', 'size', 'radius', 'placement', 'shadow', 'backdrop',
    'scrollBehavior', 'dismissable', 'keyboardDismissDisabled',
    'hideCloseButton', 'disableAnimation', 'onOpenChange', 'children',
  ])

  onMount(() => {
    if (local.onOpenChange) {
      elRef.addEventListener('um-close', () => {
        local.onOpenChange!(false)
      })
    }
  })

  return (
    <um-modal
      ref={elRef}
      attr:open={local.open ? '' : undefined}
      attr:size={local.size}
      attr:radius={local.radius}
      attr:placement={local.placement}
      attr:shadow={local.shadow}
      attr:backdrop={local.backdrop}
      attr:scroll-behavior={local.scrollBehavior}
      attr:dismissable={local.dismissable === false ? 'false' : undefined}
      attr:keyboard-dismiss-disabled={local.keyboardDismissDisabled ? '' : undefined}
      attr:hide-close-button={local.hideCloseButton ? '' : undefined}
      attr:disable-animation={local.disableAnimation ? '' : undefined}
    >
      {local.children}
    </um-modal>
  )
}

export function UmModalHeader(props: ParentProps) {
  return <um-modal-header>{props.children}</um-modal-header>
}

export function UmModalBody(props: ParentProps) {
  return <um-modal-body>{props.children}</um-modal-body>
}

export function UmModalFooter(props: ParentProps) {
  return <um-modal-footer>{props.children}</um-modal-footer>
}
```

- [ ] **Step 8: Create `packages/solid/src/index.tsx`**

```tsx
import { registerAll } from '@umstack/core'
registerAll()

export { UmButton } from './UmButton'
export type { UmButtonProps } from './UmButton'

export { UmButtonGroup } from './UmButtonGroup'
export type { UmButtonGroupProps } from './UmButtonGroup'

export { UmInput } from './UmInput'
export type { UmInputProps } from './UmInput'

export { UmModal, UmModalHeader, UmModalBody, UmModalFooter } from './UmModal'
export type { UmModalProps } from './UmModal'

export type {
  ButtonVariant, InputVariant, SemanticColor, Size, Radius,
  Shadow, LabelPlacement, ModalSize, ModalRadius, ModalPlacement,
  ModalBackdrop, ModalScrollBehavior,
} from '@umstack/core'
```

---

## Task 11: Create @umstack/remix Adapter

**Files:**
- Create: `packages/remix/package.json`
- Create: `packages/remix/tsconfig.json`
- Create: `packages/remix/vite.config.ts`
- Create: `packages/remix/src/index.ts`
- Create: `packages/remix/src/components/button.tsx`
- Create: `packages/remix/src/components/input.tsx`
- Create: `packages/remix/src/components/modal.tsx`
- Create: `packages/remix/src/types.ts`

- [ ] **Step 1: Create `packages/remix/package.json`**

```json
{
  "name": "@umstack/remix",
  "version": "0.1.0",
  "description": "Remix 3 adapter for @umstack/core — two-tier handle pattern components",
  "license": "MIT",
  "type": "module",
  "main": "./dist/remix.cjs",
  "module": "./dist/remix.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "import": "./dist/remix.js",
      "require": "./dist/remix.cjs",
      "types": "./dist/index.d.ts"
    },
    "./css": "@umstack/core/css"
  },
  "sideEffects": [
    "*.css"
  ],
  "files": ["dist"],
  "scripts": {
    "build": "tsgo --emitDeclarationOnly && vite build",
    "typecheck": "tsgo --noEmit",
    "test": "vitest run"
  },
  "peerDependencies": {
    "@remix-run/component": "^0.6.0",
    "@umstack/core": "workspace:*"
  },
  "devDependencies": {
    "@remix-run/component": "^0.6.0",
    "@typescript/native-preview": "7.0.0-dev.20260413.1",
    "@umstack/core": "workspace:*",
    "vite": "^8.0.8",
    "vitest": "^4.1.4"
  }
}
```

- [ ] **Step 2: Create `packages/remix/tsconfig.json`**

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "declaration": true,
    "declarationDir": "./dist",
    "emitDeclarationOnly": true,
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src"]
}
```

- [ ] **Step 3: Create `packages/remix/vite.config.ts`**

```ts
import { resolve } from 'node:path'
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    lib: {
      entry: resolve(import.meta.dirname, 'src/index.ts'),
      formats: ['es', 'cjs'],
      fileName: 'remix',
    },
    rolldownOptions: {
      external: [/^@remix-run\//, /^@umstack\//],
    },
  },
})
```

- [ ] **Step 4: Create `packages/remix/src/types.ts`**

```ts
// Re-export all types from core for convenience
export type {
  ButtonVariant,
  InputVariant,
  SemanticColor,
  Size,
  Radius,
  Shadow,
  LabelPlacement,
  ModalSize,
  ModalRadius,
  ModalPlacement,
  ModalBackdrop,
  ModalScrollBehavior,
} from '@umstack/core'
```

- [ ] **Step 5: Create `packages/remix/src/components/button.tsx`**

This file is a direct copy of `packages/library/src/components/button.tsx` with the CSS import changed to use `@umstack/core/css/button.css`:

```tsx
import { on } from '@remix-run/component'
import type { Handle, MixValue, RemixNode } from '@remix-run/component'
import type { ButtonVariant, Radius, SemanticColor, Size } from '../types'
import '@umstack/core/css/button.css'

export interface ButtonSetup {
  type?: 'button' | 'submit' | 'reset'
  variant?: ButtonVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  fullWidth?: boolean
  iconOnly?: boolean
  spinnerPlacement?: 'start' | 'end'
  disableAnimation?: boolean
}

export interface ButtonProps {
  href?: string
  name?: string
  value?: string
  form?: string
  title?: string
  disabled?: boolean
  loading?: boolean
  startContent?: RemixNode
  endContent?: RemixNode
  class?: string
  children?: RemixNode
  mix?: MixValue<HTMLButtonElement | HTMLAnchorElement>
}

function cls(...parts: (string | undefined | null | false)[]) {
  return parts.filter(Boolean).join(' ')
}

export function Button(handle: Handle, setup: ButtonSetup = {}) {
  let {
    type = 'button',
    variant = 'flat',
    color = 'default',
    size = 'md',
    radius,
    fullWidth,
    iconOnly,
    spinnerPlacement = 'start',
    disableAnimation,
  } = setup

  return ({
    href, name, value, form, title,
    disabled, loading, startContent, endContent,
    class: className, children, mix,
  }: ButtonProps) => {
    let isDisabled = Boolean(disabled || loading)
    let classes = cls('btn', className)
    let dataAttrs = {
      'data-variant': variant,
      'data-color': color,
      'data-size': size,
      'data-radius': radius,
      ...(fullWidth && { 'data-full-width': '' }),
      ...(iconOnly && { 'data-icon-only': '' }),
      'data-disabled': isDisabled ? 'true' : undefined,
      'data-loading': loading ? 'true' : undefined,
      ...(disableAnimation && { 'data-disable-animation': '' }),
    }

    if (href) {
      return (
        <a
          href={isDisabled ? undefined : href}
          class={classes}
          {...dataAttrs}
          title={title}
          aria-disabled={isDisabled || undefined}
          aria-busy={loading || undefined}
          tabIndex={isDisabled ? -1 : undefined}
          mix={mix}
        >
          {loading && spinnerPlacement === 'start' && <span class="btn-spinner" />}
          {startContent}
          {children}
          {endContent}
          {loading && spinnerPlacement === 'end' && <span class="btn-spinner" />}
        </a>
      )
    }

    return (
      <button
        type={type}
        name={name}
        value={value}
        form={form}
        class={classes}
        {...dataAttrs}
        title={title}
        aria-busy={loading || undefined}
        disabled={isDisabled}
        mix={mix}
      >
        {loading && spinnerPlacement === 'start' && <span class="btn-spinner" />}
        {startContent}
        {children}
        {endContent}
        {loading && spinnerPlacement === 'end' && <span class="btn-spinner" />}
      </button>
    )
  }
}

export interface ButtonGroupSetup {
  variant?: ButtonVariant
  color?: SemanticColor
  size?: Size
  fullWidth?: boolean
}

export interface ButtonGroupProps {
  class?: string
  children?: RemixNode
}

export function ButtonGroup(handle: Handle, setup: ButtonGroupSetup = {}) {
  let { variant, color, size, fullWidth } = setup

  return ({ class: className, children }: ButtonGroupProps) => (
    <div
      class={cls('btn-group', className)}
      role="group"
      data-variant={variant}
      data-color={color}
      data-size={size}
      {...(fullWidth && { 'data-full-width': '' })}
    >
      {children}
    </div>
  )
}
```

- [ ] **Step 6: Create `packages/remix/src/components/input.tsx`**

This file is a direct copy of `packages/library/src/components/input.tsx` with the CSS import changed:

```tsx
import { on, ref } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import type { InputVariant, LabelPlacement, Radius, SemanticColor, Size } from '../types'
import '@umstack/core/css/input.css'

export interface InputSetup {
  type?: string
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  autoComplete?: string
  clearable?: boolean
}

export interface InputProps {
  name?: string
  value?: string
  defaultValue?: string
  placeholder?: string
  label?: string
  description?: string
  errorMessage?: string
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  minLength?: number
  maxLength?: number
  min?: number | string
  max?: number | string
  step?: number | string
  pattern?: string
  startContent?: RemixNode
  endContent?: RemixNode
  onValueChange?: (value: string) => void
  class?: string
}

function cls(...parts: (string | undefined | null | false)[]) {
  return parts.filter(Boolean).join(' ')
}

export function Input(handle: Handle, setup: InputSetup = {}) {
  let {
    type = 'text',
    variant,
    color,
    size,
    radius,
    labelPlacement = 'inside',
    autoComplete = 'off',
    clearable = true,
  } = setup

  let inputEl: HTMLInputElement | undefined
  let currentOnValueChange: InputProps['onValueChange']

  function clear() {
    if (!inputEl) return
    inputEl.value = ''
    inputEl.focus()
    inputEl.dispatchEvent(new Event('input', { bubbles: true }))
  }

  return ({
    name, value, defaultValue, placeholder, label,
    description, errorMessage, disabled, readOnly, required,
    minLength, maxLength, min, max, step, pattern,
    startContent, endContent, onValueChange, class: className,
  }: InputProps) => {
    currentOnValueChange = onValueChange
    let isInside = labelPlacement === 'inside'
    let labelEl = label ? <label class="input-label">{label}</label> : null
    let helperId = name ? `${name}-helper` : undefined

    return (
      <div
        class={cls('input-wrapper', className)}
        data-variant={variant}
        data-color={color}
        data-size={size}
        data-radius={radius}
        data-label-placement={labelPlacement}
        data-disabled={disabled ? 'true' : undefined}
        data-required={required ? 'true' : undefined}
        data-invalid={errorMessage ? 'true' : undefined}
      >
        {!isInside && labelEl}
        <div class="input-main-wrapper">
          <div class="input-field-wrapper">
            {isInside && labelEl}
            <div class="input-inner-wrapper">
              {startContent}
              <input
                class="input"
                type={type as any}
                name={name}
                value={value}
                defaultValue={defaultValue}
                placeholder={placeholder ?? (clearable ? ' ' : undefined)}
                disabled={disabled}
                readOnly={readOnly}
                required={required}
                autoComplete={autoComplete}
                minLength={minLength}
                maxLength={maxLength}
                min={min}
                max={max}
                step={step}
                pattern={pattern}
                aria-invalid={errorMessage ? true : undefined}
                aria-describedby={helperId}
                mix={[
                  ref((node: HTMLInputElement, signal: AbortSignal) => {
                    inputEl = node
                    node.addEventListener(
                      'input',
                      (e) => {
                        currentOnValueChange?.((e.target as HTMLInputElement).value)
                      },
                      { signal },
                    )
                    signal.addEventListener('abort', () => {
                      inputEl = undefined
                    })
                  }),
                ]}
              />
              {clearable && !disabled && !readOnly && (
                <button
                  class="input-clear-btn"
                  type="button"
                  aria-label="Clear"
                  tabIndex={-1}
                  mix={[on('click', clear)]}
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="18" x2="6" y1="6" y2="18" />
                    <line x1="6" x2="18" y1="6" y2="18" />
                  </svg>
                </button>
              )}
              {endContent}
            </div>
          </div>
          {(description || errorMessage) && (
            <div class="input-helper" id={helperId}>
              {errorMessage
                ? <span class="input-error">{errorMessage}</span>
                : <span class="input-description">{description}</span>}
            </div>
          )}
        </div>
      </div>
    )
  }
}
```

- [ ] **Step 7: Create `packages/remix/src/components/modal.tsx`**

This file is a direct copy of `packages/library/src/components/modal.tsx` with the CSS import changed:

```tsx
import { on, ref } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import type {
  ModalBackdrop, ModalPlacement, ModalRadius,
  ModalScrollBehavior, ModalSize, Shadow,
} from '../types'
import '@umstack/core/css/modal.css'

export interface ModalSetup {
  size?: ModalSize
  radius?: ModalRadius
  placement?: ModalPlacement
  shadow?: Shadow
  backdrop?: ModalBackdrop
  scrollBehavior?: ModalScrollBehavior
  dismissable?: boolean
  keyboardDismissDisabled?: boolean
  hideCloseButton?: boolean
  disableAnimation?: boolean
}

export interface ModalProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  class?: string
  children?: RemixNode
}

export interface ModalSlotProps {
  id?: string
  class?: string
  children?: RemixNode
}

interface ModalContext {
  headerId: string
  bodyId: string
}

function cls(...parts: (string | undefined | null | false)[]) {
  return parts.filter(Boolean).join(' ')
}

function CloseIcon(handle: Handle, _setup: {} = {}) {
  return () => (
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      stroke-linecap="round"
      stroke-linejoin="round"
      stroke-width="2"
      viewBox="0 0 24 24"
    >
      <line x1="18" x2="6" y1="6" y2="18" />
      <line x1="6" x2="18" y1="6" y2="18" />
    </svg>
  )
}

export function Modal(handle: Handle<ModalContext>, setup: ModalSetup = {}) {
  let {
    size = 'md',
    radius = 'lg',
    placement = 'auto',
    shadow = 'lg',
    backdrop = 'opaque',
    scrollBehavior = 'normal',
    dismissable = true,
    keyboardDismissDisabled = false,
    hideCloseButton = false,
    disableAnimation = false,
  } = setup

  let dialogEl: HTMLDialogElement | undefined
  let prevOpen: boolean | undefined
  let currentOnOpenChange: ModalProps['onOpenChange']
  const headerId = `${handle.id}-header`
  const bodyId = `${handle.id}-body`

  handle.context.set({ headerId, bodyId } satisfies ModalContext)

  return (props: ModalProps) => {
    const { open = false, onOpenChange, class: className, children } = props
    currentOnOpenChange = onOpenChange

    if (open !== prevOpen) {
      prevOpen = open
      handle.queueTask(() => {
        if (!dialogEl) return
        if (open && !dialogEl.open) dialogEl.showModal()
        if (!open && dialogEl.open) dialogEl.close()
      })
    }

    return (
      <dialog
        class={cls('modal', className)}
        role="dialog"
        aria-modal="true"
        aria-labelledby={headerId}
        aria-describedby={bodyId}
        data-size={size}
        data-radius={radius}
        data-placement={placement}
        data-shadow={shadow}
        data-backdrop={backdrop}
        data-scroll-behavior={scrollBehavior}
        data-has-close-button={hideCloseButton ? 'false' : 'true'}
        data-dismissable={dismissable ? 'true' : 'false'}
        {...(disableAnimation && { 'data-disable-animation': '' })}
        mix={[
          ref((node: HTMLDialogElement, signal: AbortSignal) => {
            dialogEl = node
            node.addEventListener('cancel', (e) => {
              e.preventDefault()
              if (!keyboardDismissDisabled) {
                currentOnOpenChange?.(false)
              }
            }, { signal })
            node.addEventListener('click', (e) => {
              if (e.target === dialogEl && dismissable) {
                currentOnOpenChange?.(false)
              }
            }, { signal })
            signal.addEventListener('abort', () => {
              dialogEl = undefined
            })
          }),
        ]}
      >
        {!hideCloseButton && (
          <button
            class="modal-close-btn"
            aria-label="Close"
            mix={[
              on('click', () => {
                onOpenChange?.(false)
              }),
            ]}
          >
            <CloseIcon />
          </button>
        )}
        {children}
      </dialog>
    )
  }
}

export function ModalHeader(handle: Handle, _setup: {} = {}) {
  const ctx = handle.context.get(Modal)
  const defaultId = ctx?.headerId

  return ({ id = defaultId, class: className, children }: ModalSlotProps) => (
    <header id={id} class={cls('modal-header', className)}>
      {children}
    </header>
  )
}

export function ModalBody(handle: Handle, _setup: {} = {}) {
  const ctx = handle.context.get(Modal)
  const defaultId = ctx?.bodyId

  return ({ id = defaultId, class: className, children }: ModalSlotProps) => (
    <div id={id} class={cls('modal-body', className)}>
      {children}
    </div>
  )
}

export function ModalFooter(handle: Handle, _setup: {} = {}) {
  return ({ class: className, children }: Omit<ModalSlotProps, 'id'>) => (
    <footer class={cls('modal-footer', className)}>{children}</footer>
  )
}
```

- [ ] **Step 8: Create `packages/remix/src/index.ts`**

```ts
export { Button, ButtonGroup } from './components/button'
export type { ButtonSetup, ButtonProps, ButtonGroupSetup, ButtonGroupProps } from './components/button'

export { Input } from './components/input'
export type { InputSetup, InputProps } from './components/input'

export { Modal, ModalHeader, ModalBody, ModalFooter } from './components/modal'
export type { ModalSetup, ModalProps, ModalSlotProps } from './components/modal'

export type {
  ButtonVariant,
  InputVariant,
  SemanticColor,
  Size,
  Radius,
  Shadow,
  LabelPlacement,
  ModalSize,
  ModalRadius,
  ModalPlacement,
  ModalBackdrop,
  ModalScrollBehavior,
} from './types'
```

---

## Task 12: Update Playground

**Files:**
- Modify: `playground/package.json`
- Modify: `playground/src/main.ts`
- Modify: `playground/src/previews.tsx`
- Modify: `playground/src/registry.ts`
- Modify: `playground/src/views/component-page.ts`

- [ ] **Step 1: Update `playground/package.json` to depend on `@umstack/core`**

Add `@umstack/core` as a dependency alongside the existing `library` dependency:

```json
{
  "dependencies": {
    "@remix-run/component": "^0.6.0",
    "@umstack/core": "workspace:*",
    "library": "workspace:*"
  }
}
```

- [ ] **Step 2: Update `playground/src/main.ts` to register core elements**

Add the core import at the top of the file:

```ts
import { registerAll } from '@umstack/core'
import '@umstack/core/css'

registerAll()

import { getBySlug } from './registry'
import { renderSidebar } from './views/sidebar'
import { renderComponentPage } from './views/component-page'
import { renderHome } from './views/home'

let sidebarEl = document.getElementById('sidebar')!
let mainEl = document.getElementById('main')!

function navigate(slug: string) {
  location.hash = slug
}

let sidebar = renderSidebar(sidebarEl, navigate)

function route() {
  let slug = location.hash.slice(1)
  let entry = slug ? getBySlug(slug) : null

  if (entry) {
    sidebar.setActive(slug)
    renderComponentPage(mainEl, entry)
    mainEl.scrollTo(0, 0)
  } else {
    sidebar.setActive(null)
    renderHome(mainEl, navigate)
  }
}

window.addEventListener('hashchange', route)
route()
```

- [ ] **Step 3: Update `playground/src/previews.tsx` to add core web component previews**

Add new preview functions that use DOM API methods for core web component showcases. These use `document.createElement` and `el.append()` -- never `innerHTML`:

```ts
// Add to the previews record, after existing entries:

// Inside the previews object, add a 'button-core' entry:
'button-core'(container) {
  let section = document.createElement('div')
  section.className = 'showcase'

  // Variants
  let variantSection = document.createElement('div')
  variantSection.className = 'showcase__section'
  let variantLabel = document.createElement('h3')
  variantLabel.className = 'showcase__label'
  variantLabel.textContent = 'Variants (Core Web Components)'
  variantSection.append(variantLabel)
  let variantRow = document.createElement('div')
  variantRow.className = 'showcase__row'

  const variants = ['solid', 'bordered', 'light', 'flat', 'faded', 'shadow', 'ghost']
  for (let v of variants) {
    let item = document.createElement('div')
    item.className = 'showcase__item'
    let label = document.createElement('span')
    label.className = 'showcase__item-label'
    label.textContent = v
    let btn = document.createElement('um-button')
    btn.setAttribute('variant', v)
    btn.setAttribute('color', 'primary')
    btn.textContent = v
    item.append(label, btn)
    variantRow.append(item)
  }
  variantSection.append(variantRow)

  // Colors
  let colorSection = document.createElement('div')
  colorSection.className = 'showcase__section'
  let colorLabel = document.createElement('h3')
  colorLabel.className = 'showcase__label'
  colorLabel.textContent = 'Colors (solid)'
  colorSection.append(colorLabel)
  let colorRow = document.createElement('div')
  colorRow.className = 'showcase__row'

  const colors = ['default', 'primary', 'secondary', 'success', 'warning', 'danger']
  for (let c of colors) {
    let item = document.createElement('div')
    item.className = 'showcase__item'
    let label = document.createElement('span')
    label.className = 'showcase__item-label'
    label.textContent = c
    let btn = document.createElement('um-button')
    btn.setAttribute('variant', 'solid')
    btn.setAttribute('color', c)
    btn.textContent = c
    item.append(label, btn)
    colorRow.append(item)
  }
  colorSection.append(colorRow)

  // Sizes
  let sizeSection = document.createElement('div')
  sizeSection.className = 'showcase__section'
  let sizeLabel = document.createElement('h3')
  sizeLabel.className = 'showcase__label'
  sizeLabel.textContent = 'Sizes'
  sizeSection.append(sizeLabel)
  let sizeRow = document.createElement('div')
  sizeRow.className = 'showcase__row'

  for (let s of ['sm', 'md', 'lg']) {
    let item = document.createElement('div')
    item.className = 'showcase__item'
    let label = document.createElement('span')
    label.className = 'showcase__item-label'
    label.textContent = s
    let btn = document.createElement('um-button')
    btn.setAttribute('variant', 'solid')
    btn.setAttribute('color', 'primary')
    btn.setAttribute('size', s)
    btn.textContent = s.charAt(0).toUpperCase() + s.slice(1)
    item.append(label, btn)
    sizeRow.append(item)
  }
  sizeSection.append(sizeRow)

  // States
  let stateSection = document.createElement('div')
  stateSection.className = 'showcase__section'
  let stateLabel = document.createElement('h3')
  stateLabel.className = 'showcase__label'
  stateLabel.textContent = 'States'
  stateSection.append(stateLabel)
  let stateRow = document.createElement('div')
  stateRow.className = 'showcase__row'

  let loadingItem = document.createElement('div')
  loadingItem.className = 'showcase__item'
  let loadingLabel = document.createElement('span')
  loadingLabel.className = 'showcase__item-label'
  loadingLabel.textContent = 'loading'
  let loadingBtn = document.createElement('um-button')
  loadingBtn.setAttribute('variant', 'solid')
  loadingBtn.setAttribute('color', 'primary')
  loadingBtn.setAttribute('loading', '')
  loadingBtn.textContent = 'Saving...'
  loadingItem.append(loadingLabel, loadingBtn)

  let disabledItem = document.createElement('div')
  disabledItem.className = 'showcase__item'
  let disabledLabel = document.createElement('span')
  disabledLabel.className = 'showcase__item-label'
  disabledLabel.textContent = 'disabled'
  let disabledBtn = document.createElement('um-button')
  disabledBtn.setAttribute('variant', 'solid')
  disabledBtn.setAttribute('color', 'primary')
  disabledBtn.setAttribute('disabled', '')
  disabledBtn.textContent = 'Disabled'
  disabledItem.append(disabledLabel, disabledBtn)

  stateRow.append(loadingItem, disabledItem)
  stateSection.append(stateRow)

  section.append(variantSection, colorSection, sizeSection, stateSection)
  container.append(section)
},

'input-core'(container) {
  let section = document.createElement('div')
  section.className = 'showcase'

  // Variants
  let variantSection = document.createElement('div')
  variantSection.className = 'showcase__section'
  let variantLabel = document.createElement('h3')
  variantLabel.className = 'showcase__label'
  variantLabel.textContent = 'Variants (Core Web Components)'
  variantSection.append(variantLabel)
  let grid = document.createElement('div')
  grid.className = 'showcase__grid'

  const variants = ['flat', 'bordered', 'faded', 'underlined']
  for (let v of variants) {
    let input = document.createElement('um-input')
    input.setAttribute('variant', v)
    input.setAttribute('label', v)
    input.setAttribute('placeholder', v + ' variant')
    input.setAttribute('label-placement', 'outside')
    grid.append(input)
  }
  variantSection.append(grid)

  // States
  let stateSection = document.createElement('div')
  stateSection.className = 'showcase__section'
  let stateLabel = document.createElement('h3')
  stateLabel.className = 'showcase__label'
  stateLabel.textContent = 'States'
  stateSection.append(stateLabel)
  let stateGrid = document.createElement('div')
  stateGrid.className = 'showcase__grid'

  let errorInput = document.createElement('um-input')
  errorInput.setAttribute('variant', 'bordered')
  errorInput.setAttribute('label', 'With error')
  errorInput.setAttribute('label-placement', 'outside')
  errorInput.setAttribute('error-message', 'This field is required')

  let disabledInput = document.createElement('um-input')
  disabledInput.setAttribute('variant', 'bordered')
  disabledInput.setAttribute('label', 'Disabled')
  disabledInput.setAttribute('label-placement', 'outside')
  disabledInput.setAttribute('disabled', '')

  let requiredInput = document.createElement('um-input')
  requiredInput.setAttribute('variant', 'bordered')
  requiredInput.setAttribute('label', 'Required')
  requiredInput.setAttribute('label-placement', 'outside')
  requiredInput.setAttribute('required', '')

  stateGrid.append(errorInput, disabledInput, requiredInput)
  stateSection.append(stateGrid)

  section.append(variantSection, stateSection)
  container.append(section)
},

'modal-core'(container) {
  let section = document.createElement('div')
  section.className = 'showcase'

  let triggerSection = document.createElement('div')
  triggerSection.className = 'showcase__section'
  let triggerLabel = document.createElement('h3')
  triggerLabel.className = 'showcase__label'
  triggerLabel.textContent = 'Open modals (Core Web Components)'
  triggerSection.append(triggerLabel)
  let triggerRow = document.createElement('div')
  triggerRow.className = 'showcase__row'

  // Default modal
  let modal = document.createElement('um-modal')
  modal.setAttribute('size', 'md')
  modal.setAttribute('backdrop', 'opaque')
  let modalHeader = document.createElement('um-modal-header')
  modalHeader.textContent = 'Default Modal'
  let modalBody = document.createElement('um-modal-body')
  let bodyText = document.createElement('p')
  bodyText.textContent = 'This is a core web component modal with an opaque backdrop.'
  modalBody.append(bodyText)
  let modalFooter = document.createElement('um-modal-footer')
  let closeFooterBtn = document.createElement('um-button')
  closeFooterBtn.setAttribute('variant', 'solid')
  closeFooterBtn.setAttribute('color', 'primary')
  closeFooterBtn.setAttribute('size', 'sm')
  closeFooterBtn.textContent = 'Close'
  closeFooterBtn.addEventListener('click', () => { modal.removeAttribute('open') })
  modalFooter.append(closeFooterBtn)
  modal.append(modalHeader, modalBody, modalFooter)

  let trigger = document.createElement('button')
  trigger.className = 'showcase__trigger'
  trigger.textContent = 'Default (md)'
  trigger.addEventListener('click', () => { modal.setAttribute('open', '') })

  // Blur modal
  let blurModal = document.createElement('um-modal')
  blurModal.setAttribute('size', 'md')
  blurModal.setAttribute('backdrop', 'blur')
  let blurHeader = document.createElement('um-modal-header')
  blurHeader.textContent = 'Blur Backdrop'
  let blurBody = document.createElement('um-modal-body')
  let blurText = document.createElement('p')
  blurText.textContent = 'This modal uses a blur backdrop with backdrop-filter blur effect.'
  blurBody.append(blurText)
  let blurFooter = document.createElement('um-modal-footer')
  let blurCloseBtn = document.createElement('um-button')
  blurCloseBtn.setAttribute('variant', 'solid')
  blurCloseBtn.setAttribute('color', 'primary')
  blurCloseBtn.setAttribute('size', 'sm')
  blurCloseBtn.textContent = 'Got it'
  blurCloseBtn.addEventListener('click', () => { blurModal.removeAttribute('open') })
  blurFooter.append(blurCloseBtn)
  blurModal.append(blurHeader, blurBody, blurFooter)

  let blurTrigger = document.createElement('button')
  blurTrigger.className = 'showcase__trigger'
  blurTrigger.textContent = 'Blur backdrop'
  blurTrigger.addEventListener('click', () => { blurModal.setAttribute('open', '') })

  triggerRow.append(trigger, blurTrigger)
  triggerSection.append(triggerRow)
  section.append(triggerSection, modal, blurModal)
  container.append(section)
},
```

- [ ] **Step 4: Update `playground/src/registry.ts` to add framework code tab examples**

Update the example fields in the registry entries for Button, Input, and Modal to include multi-framework code examples. Add a new `examples` field (array) alongside the existing `example` field:

```ts
// Add this type to the ComponentEntry interface:
export interface FrameworkExample {
  framework: string
  code: string
}

// Then in the ComponentEntry interface, add:
// examples?: FrameworkExample[]

// For the Button entry, add:
examples: [
  {
    framework: 'Core',
    code: `<um-button variant="solid" color="primary">Click me</um-button>`,
  },
  {
    framework: 'React',
    code: `import { UmButton } from '@umstack/react'

function App() {
  return <UmButton variant="solid" color="primary">Click me</UmButton>
}`,
  },
  {
    framework: 'Vue',
    code: `<script setup>
import { UmButton } from '@umstack/vue'
</script>

<template>
  <UmButton variant="solid" color="primary">Click me</UmButton>
</template>`,
  },
  {
    framework: 'Solid',
    code: `import { UmButton } from '@umstack/solid'

function App() {
  return <UmButton variant="solid" color="primary">Click me</UmButton>
}`,
  },
  {
    framework: 'Remix',
    code: `import type { Handle } from '@remix-run/component'
import { Button } from '@umstack/remix'

function App(handle: Handle) {
  let btn = Button(handle, { variant: 'solid', color: 'primary' })
  return () => btn({ children: 'Click me' })
}`,
  },
],
```

- [ ] **Step 5: Update `playground/src/views/component-page.ts` to render framework code tabs**

Add a code tab renderer using DOM APIs. Below the existing code example section, add framework tabs when `entry.examples` exists:

```ts
// After the existing code example section, add:
if (entry.examples && entry.examples.length > 0) {
  let tabContainer = el('div', { className: 'code-tabs' })

  // Tab buttons
  let tabBar = el('div', { className: 'code-tabs__bar' })
  let panels: HTMLElement[] = []

  for (let i = 0; i < entry.examples.length; i++) {
    let example = entry.examples[i]

    let tabBtn = el('button', {
      className: 'code-tabs__tab' + (i === 0 ? ' code-tabs__tab--active' : ''),
      onClick() {
        // Deactivate all
        for (let btn of tabBar.children) {
          (btn as HTMLElement).classList.remove('code-tabs__tab--active')
        }
        for (let panel of panels) {
          panel.style.display = 'none'
        }
        // Activate this one
        tabBtn.classList.add('code-tabs__tab--active')
        panels[i].style.display = ''
      },
    }, example.framework)
    tabBar.append(tabBtn)

    let panel = el(
      'div',
      {
        className: 'code-tabs__panel',
        style: { display: i === 0 ? '' : 'none' },
      },
      el('pre', { className: 'code__block' }, el('code', null, example.code)),
    )
    panels.push(panel)
  }

  tabContainer.append(tabBar)
  for (let panel of panels) tabContainer.append(panel)

  let tabSection = el(
    'section',
    { className: 'page__section' },
    el('h2', { className: 'section__title' }, 'Framework Examples'),
    tabContainer,
  )
  container.appendChild(tabSection)
}
```

---

## Task 13: Update Root Build Scripts and CI/CD

**Files:**
- Modify: `package.json` (root)
- Modify: `.github/workflows/ci.yml`
- Modify: `.github/workflows/publish.yml`

- [ ] **Step 1: Update root `package.json` scripts**

```json
{
  "scripts": {
    "build": "pnpm -r run build",
    "dev": "pnpm --filter playground dev",
    "playground": "pnpm --filter playground dev",
    "typecheck": "pnpm -r run typecheck",
    "test": "pnpm -r run test",
    "test:e2e": "playwright test"
  }
}
```

No change needed -- the existing scripts already use `-r` (recursive) which covers all workspace packages.

- [ ] **Step 2: Update `.github/workflows/ci.yml`**

The existing CI runs `pnpm -r` commands via root scripts, so it already covers new packages. No change needed unless test or typecheck scripts differ.

- [ ] **Step 3: Update `.github/workflows/publish.yml` to publish core and adapters**

```yaml
name: Publish to npm

on:
  push:
    tags:
      - "v*"

jobs:
  publish:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      id-token: write
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm
          registry-url: https://registry.npmjs.org

      - run: pnpm install --frozen-lockfile

      - run: pnpm -r run build

      - run: pnpm --filter @umstack/core publish --no-git-checks --access public
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}

      - run: pnpm --filter @umstack/remix publish --no-git-checks --access public
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}

      - run: pnpm --filter @umstack/react publish --no-git-checks --access public
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}

      - run: pnpm --filter @umstack/vue publish --no-git-checks --access public
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}

      - run: pnpm --filter @umstack/angular publish --no-git-checks --access public
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}

      - run: pnpm --filter @umstack/solid publish --no-git-checks --access public
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}

      - run: pnpm --filter library publish --no-git-checks --access public
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}

      - run: pnpm --filter library-cli publish --no-git-checks --access public
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}
```

---

## Task 14: Deprecate packages/library -- Re-export @umstack/remix

**Files:**
- Modify: `packages/library/package.json`
- Modify: `packages/library/src/index.ts`
- Modify: `packages/library/src/components/button.tsx`
- Modify: `packages/library/src/components/input.tsx`
- Modify: `packages/library/src/components/modal.tsx`

- [ ] **Step 1: Add `@umstack/core` and `@umstack/remix` as dependencies to `packages/library/package.json`**

```json
{
  "peerDependencies": {
    "@remix-run/component": "^0.6.0",
    "@umstack/core": "workspace:*",
    "@umstack/remix": "workspace:*"
  },
  "devDependencies": {
    "@remix-run/component": "^0.6.0",
    "@umstack/core": "workspace:*",
    "@umstack/remix": "workspace:*",
    "@typescript/native-preview": "7.0.0-dev.20260413.1",
    "vite": "^8.0.8",
    "vite-plugin-dts": "^4.5.4",
    "vitest": "^4.1.4"
  }
}
```

- [ ] **Step 2: Update `packages/library/src/index.ts` to re-export from @umstack/remix**

```ts
/**
 * @deprecated Use @umstack/remix directly. This package re-exports @umstack/remix
 * for backward compatibility and will be removed in a future major version.
 */

// Keep existing local exports that are NOT in @umstack/remix (Counter, Toggle)
export { Counter } from './components/counter'
export type { CounterProps } from './components/counter'

export { Toggle } from './components/toggle'
export type { ToggleProps } from './components/toggle'

// Re-export everything from @umstack/remix
export {
  Button, ButtonGroup,
  Input,
  Modal, ModalHeader, ModalBody, ModalFooter,
} from '@umstack/remix'

export type {
  ButtonSetup, ButtonProps, ButtonGroupSetup, ButtonGroupProps,
  InputSetup, InputProps,
  ModalSetup, ModalProps, ModalSlotProps,
} from '@umstack/remix'

export type {
  ButtonVariant,
  InputVariant,
  SemanticColor,
  Size,
  Radius,
  Shadow,
  LabelPlacement,
  ModalSize,
  ModalRadius,
  ModalPlacement,
  ModalBackdrop,
  ModalScrollBehavior,
} from '@umstack/remix'
```

- [ ] **Step 3: Delete the local CSS from the library component files (optional clean-up)**

The CSS import in `button.tsx`, `input.tsx`, `modal.tsx` can remain since they still need to compile. Alternatively, remove the local CSS files and add `@umstack/core/css` as a side-effect import in the library's index. This is a soft deprecation -- the local component files can be removed entirely in a future version once all consumers migrate to `@umstack/remix`.

- [ ] **Step 4: Update `packages/library/vite.config.ts` to externalize @umstack packages**

```ts
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import dts from 'vite-plugin-dts'

export default defineConfig({
  plugins: [
    dts({ include: ['src'] }),
  ],
  build: {
    lib: {
      entry: resolve(import.meta.dirname, 'src/index.ts'),
      formats: ['es', 'cjs'],
      fileName: 'library',
    },
    rolldownOptions: {
      external: [/^@remix-run\//, /^@umstack\//],
    },
  },
})
```

---

## Task 15: Full Integration Verification

**Files:**
- No new files

- [ ] **Step 1: Install all workspace dependencies**

```bash
pnpm install
```

- [ ] **Step 2: Run full typecheck**

```bash
pnpm typecheck
```

Expect: all packages pass with zero errors.

- [ ] **Step 3: Run all tests**

```bash
pnpm test
```

Expect: `@umstack/core` tests pass (UmButton, UmButtonGroup, UmInput, UmModal), existing `library` tests pass.

- [ ] **Step 4: Run full build**

```bash
pnpm build
```

Expect: all packages build. Verify output files:

```bash
ls packages/core/dist/core.js packages/core/dist/core.css
ls packages/remix/dist/remix.js
ls packages/react/dist/react.js
ls packages/vue/dist/vue.js
ls packages/solid/dist/solid.js
ls packages/library/dist/library.js
```

- [ ] **Step 5: Run playground dev server**

```bash
pnpm dev
```

Expect: playground starts, core web component previews render correctly, framework code tabs switch between examples.

- [ ] **Step 6: Run E2E tests**

```bash
pnpm test:e2e
```

Expect: existing E2E tests still pass. If any tests reference DOM structure that changed (e.g., playground layout), update selectors.

- [ ] **Step 7: Verify npm package contents**

```bash
cd packages/core && pnpm pack --dry-run
cd packages/remix && pnpm pack --dry-run
cd packages/react && pnpm pack --dry-run
```

Expect: each tarball includes `dist/` with JS, CSS (core only), and type declarations. No source files leaked.

- [ ] **Step 8: Verify library backward compatibility**

```bash
cd packages/library && pnpm test
```

Expect: all existing library tests still pass, confirming that the re-export from `@umstack/remix` maintains the same public API.
