# Phase 1: Leaf Components Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Migrate 14 leaf components (no inter-component dependencies) from documents-ui into umstack across all 8 framework adapters.

**Architecture:** Each component follows the established Button/Input/Modal pattern: CSS in core with `@layer components` + data-attribute selectors, types in core, Web Component in web, then React/Vue/Angular/Solid/Remix/Svelte adapters. Every adapter renders native HTML elements.

**Tech Stack:** CSS (modern: nesting, color-mix, @layer), TypeScript, Vite, Vitest, React 19, Vue 3.5, Angular 19, SolidJS 1.9, Remix 3, Svelte 5

**Source:** `/Users/andrewshpak/Workspace/Github/documents-ui/app/shared/ui/`

---

## File Structure

Each component adds files to these packages:

| Package | File pattern | Example |
|---------|-------------|---------|
| core | `src/css/<component>.css` | `src/css/checkbox.css` |
| core | `src/types.ts` (append types) | `CheckboxSize` if needed |
| web | `src/elements/um-<component>.ts` | `src/elements/um-checkbox.ts` |
| web | `src/__tests__/um-<component>.test.ts` | `src/__tests__/um-checkbox.test.ts` |
| react | `src/<component>.tsx` | `src/checkbox.tsx` |
| vue | `src/<Component>.vue` | `src/Checkbox.vue` |
| angular | `src/<component>.component.ts` | `src/checkbox.component.ts` |
| solid | `src/<component>.tsx` | `src/checkbox.tsx` |
| remix | `src/<component>.tsx` | `src/checkbox.tsx` |
| svelte | `src/<Component>.svelte` | `src/Checkbox.svelte` |

Plus updates to: each package's `index.ts`, `vite.config.ts`, `package.json` exports, web's `register.ts`, and web's `vitest.config.ts` aliases.

---

## Task 0: Add new core types

**Files:**
- Modify: `packages/core/src/types.ts`
- Modify: `packages/core/src/index.ts`

- [ ] **Step 1: Add all Phase 1 type unions to types.ts**

Append to `packages/core/src/types.ts`:

```typescript
// Phase 1 types
export type Orientation = 'horizontal' | 'vertical'
export type SpinnerVariant = 'default' | 'gradient' | 'spinner' | 'simple' | 'wave' | 'dots'
export type LinkColor = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'foreground'
export type LinkUnderline = 'none' | 'always' | 'hover' | 'active' | 'focus'
export type ToggleVariant = 'default' | 'ghost'
```

- [ ] **Step 2: Re-export new types from index.ts**

Add to the `export type {}` block in `packages/core/src/index.ts`:

```typescript
Orientation,
SpinnerVariant,
LinkColor,
LinkUnderline,
ToggleVariant,
```

- [ ] **Step 3: Build core to verify**

Run: `cd packages/core && pnpm build`
Expected: Clean build, new types in dist

- [ ] **Step 4: Commit**

```bash
git add packages/core/src/types.ts packages/core/src/index.ts
git commit -m "feat(core): add Phase 1 type unions"
```

---

## Task 1: Divider

The simplest component — a semantic `<hr>` with orientation support.

**Files:**
- Create: `packages/core/src/css/divider.css`
- Create: `packages/web/src/elements/um-divider.ts`
- Create: `packages/web/src/__tests__/um-divider.test.ts`
- Create: `packages/react/src/divider.tsx`
- Create: `packages/vue/src/Divider.vue`
- Create: `packages/angular/src/divider.component.ts`
- Create: `packages/solid/src/divider.tsx`
- Create: `packages/remix/src/divider.tsx`
- Create: `packages/svelte/src/Divider.svelte`
- Modify: all package index.ts, vite.config.ts, package.json

- [ ] **Step 1: Create CSS**

Create `packages/core/src/css/divider.css`. Copy the CSS from `documents-ui/app/shared/ui/divider/divider.css`, adapting to umstack patterns. The divider uses `.divider` class with `data-orientation` attribute.

- [ ] **Step 2: Add CSS import to core index.ts**

Add `import './css/divider.css'` to `packages/core/src/index.ts`.

- [ ] **Step 3: Add CSS export to core package.json**

Add `"./css/divider": "./dist/divider.css"` to the exports map.

- [ ] **Step 4: Update core vite.config.ts if needed**

If core builds a single bundle, the CSS will be included automatically via the import. Verify by building.

- [ ] **Step 5: Create Web Component**

Create `packages/web/src/elements/um-divider.ts`:

```typescript
import '@umstack/core/css/divider'

export class UmDivider extends HTMLElement {
  static observedAttributes = ['orientation']

  connectedCallback() {
    if (!this.querySelector('hr')) {
      const hr = document.createElement('hr')
      hr.className = 'divider'
      hr.setAttribute('role', 'separator')
      this.replaceChildren(hr)
      this._patch()
    }
  }

  attributeChangedCallback() {
    if (this.isConnected) this._patch()
  }

  private _patch() {
    const hr = this.querySelector('hr')
    if (!hr) return
    const orientation = this.getAttribute('orientation') || 'horizontal'
    hr.dataset.orientation = orientation
    hr.setAttribute('aria-orientation', orientation)
  }
}
```

- [ ] **Step 6: Register the Web Component**

Add to `packages/web/src/register.ts`:
```typescript
import { UmDivider } from './elements/um-divider.js'
customElements.define('um-divider', UmDivider)
```

Add to `packages/web/src/index.ts`:
```typescript
export { UmDivider } from './elements/um-divider.js'
```

- [ ] **Step 7: Add web vite entry + package.json export**

Add `'elements/um-divider': resolve(...)` to web vite.config.ts entry.
Add `"./divider"` export to web package.json.

- [ ] **Step 8: Add vitest alias**

Add `'@umstack/core/css/divider': resolve(...)` to web vitest.config.ts aliases.

- [ ] **Step 9: Write web component test**

Create `packages/web/src/__tests__/um-divider.test.ts`:

```typescript
import { describe, it, expect, beforeAll } from 'vitest'
import { UmDivider } from '../elements/um-divider.js'

beforeAll(() => {
  if (!customElements.get('um-divider')) {
    customElements.define('um-divider', UmDivider)
  }
})

describe('UmDivider', () => {
  it('renders an hr with default horizontal orientation', () => {
    const el = document.createElement('um-divider') as UmDivider
    document.body.appendChild(el)
    const hr = el.querySelector('hr')
    expect(hr).toBeTruthy()
    expect(hr!.dataset.orientation).toBe('horizontal')
    expect(hr!.getAttribute('aria-orientation')).toBe('horizontal')
    el.remove()
  })

  it('renders vertical orientation', () => {
    const el = document.createElement('um-divider') as UmDivider
    el.setAttribute('orientation', 'vertical')
    document.body.appendChild(el)
    const hr = el.querySelector('hr')
    expect(hr!.dataset.orientation).toBe('vertical')
    el.remove()
  })
})
```

- [ ] **Step 10: Run tests**

Run: `cd packages/web && pnpm test`
Expected: All divider tests pass.

- [ ] **Step 11: Create React adapter**

Create `packages/react/src/divider.tsx`:

```typescript
import '@umstack/core/css/divider'
import { cls } from '@umstack/core'
import type { Orientation } from '@umstack/core'

export interface DividerProps {
  orientation?: Orientation
  className?: string
}

export function Divider({ orientation = 'horizontal', className }: DividerProps) {
  return (
    <hr
      className={cls('divider', className)}
      role="separator"
      aria-orientation={orientation}
      data-orientation={orientation}
    />
  )
}
```

Add export to `packages/react/src/index.ts`, entry to vite.config.ts, export to package.json.

- [ ] **Step 12: Create Vue adapter**

Create `packages/vue/src/Divider.vue`:

```vue
<script setup lang="ts">
import '@umstack/core/css/divider'
import type { Orientation } from '@umstack/core/types'

const { orientation = 'horizontal' } = defineProps<{
  orientation?: Orientation
}>()
</script>

<template>
  <hr class="divider" role="separator" :aria-orientation="orientation" :data-orientation="orientation" />
</template>
```

Create `packages/vue/src/divider.ts`:
```typescript
export { default as Divider } from './Divider.vue'
```

Add export to index.ts, entry to vite.config.ts, export to package.json.

- [ ] **Step 13: Create Angular adapter**

Create `packages/angular/src/divider.component.ts`:

```typescript
import '@umstack/core/css/divider'
import { Component, ChangeDetectionStrategy, input } from '@angular/core'
import type { Orientation } from '@umstack/core'

@Component({
  selector: 'um-divider',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <hr class="divider" role="separator"
      [attr.aria-orientation]="orientation()"
      [attr.data-orientation]="orientation()" />
  `,
})
export class UmDivider {
  readonly orientation = input<Orientation>('horizontal')
}
```

Add export to index.ts, entry to vite.config.ts, export to package.json.

- [ ] **Step 14: Create Solid adapter**

Create `packages/solid/src/divider.tsx`:

```typescript
import '@umstack/core/css/divider'
import { cls } from '@umstack/core'
import type { Orientation } from '@umstack/core'
import { splitProps } from 'solid-js'

export interface DividerProps {
  orientation?: Orientation
  class?: string
}

export function Divider(props: DividerProps) {
  const [local, others] = splitProps(props, ['orientation', 'class'])
  const orientation = () => local.orientation ?? 'horizontal'

  return (
    <hr
      class={cls('divider', local.class)}
      role="separator"
      aria-orientation={orientation()}
      data-orientation={orientation()}
      {...others}
    />
  )
}
```

Add export to index.ts, entry to vite.config.ts, export to package.json.

- [ ] **Step 15: Create Remix adapter**

Create `packages/remix/src/divider.tsx`:

```typescript
import '@umstack/core/css/divider'
import { cls } from '@umstack/core'
import type { Orientation } from '@umstack/core'
import type { Handle, RemixNode } from '@remix-run/component'

export interface DividerSetup {
  orientation?: Orientation
}

export interface DividerProps {
  class?: string
}

export function Divider(handle: Handle, setup: DividerSetup = {}) {
  const { orientation = 'horizontal' } = setup

  return ({ class: className }: DividerProps) => (
    <hr
      class={cls('divider', className)}
      role="separator"
      aria-orientation={orientation}
      data-orientation={orientation}
    />
  )
}
```

Add export to index.ts, entry to vite.config.ts, export to package.json.

- [ ] **Step 16: Create Svelte adapter**

Create `packages/svelte/src/Divider.svelte`:

```svelte
<script lang="ts">
  import '@umstack/core/css/divider'
  import type { Orientation } from '@umstack/core/types'

  let { orientation = 'horizontal' }: { orientation?: Orientation } = $props()
</script>

<hr class="divider" role="separator" aria-orientation={orientation} data-orientation={orientation} />
```

Create `packages/svelte/src/divider.ts`:
```typescript
export { default as Divider } from './Divider.svelte'
```

Add export to index.ts, entry to vite.config.ts, export to package.json.

- [ ] **Step 17: Build all packages and verify**

Run: `pnpm build`
Expected: Clean build across all packages.

- [ ] **Step 18: Commit**

```bash
git add -A
git commit -m "feat: add Divider component across all adapters"
```

---

## Task 2: Spacer

Decorative spacing element with x/y dimensions.

**Files:** Same pattern as Task 1 but for spacer.

- [ ] **Step 1: Create `packages/core/src/css/spacer.css`**

```css
@layer components {
  .spacer {
    display: block;
    inline-size: var(--spacer-x, 1px);
    block-size: var(--spacer-y, 1px);
    flex-shrink: 0;

    &[data-inline] {
      display: inline-block;
    }
  }
}
```

- [ ] **Step 2: Add CSS import to core index.ts, export to core package.json**

- [ ] **Step 3: Create Web Component `packages/web/src/elements/um-spacer.ts`**

Observed attributes: `x`, `y`, `inline`. Sets `--spacer-x` and `--spacer-y` CSS custom properties on inner div. Sets `aria-hidden="true"`.

- [ ] **Step 4: Register, export, add vite entry, vitest alias**

- [ ] **Step 5: Write test `packages/web/src/__tests__/um-spacer.test.ts`**

Test: renders with aria-hidden, sets CSS variables from x/y attributes, supports inline mode.

- [ ] **Step 6: Run tests, verify pass**

- [ ] **Step 7: Create all 6 framework adapters**

Each adapter renders a `<div>` with class `spacer`, `aria-hidden="true"`, CSS custom properties for x/y, and optional `data-inline` attribute. Follow the exact same patterns from Divider for each framework.

React props: `x?: string, y?: string, inline?: boolean, className?: string`
Vue props: same with style binding for CSS vars
Angular: signal inputs, style binding
Solid: splitProps, style object
Remix: Setup has `inline`, Props has `x`, `y`, `class`
Svelte: `$props()`, style attribute

- [ ] **Step 8: Update all index.ts, vite.config.ts, package.json exports**

- [ ] **Step 9: Build and verify**

Run: `pnpm build`

- [ ] **Step 10: Commit**

```bash
git commit -m "feat: add Spacer component across all adapters"
```

---

## Task 3: Skeleton

Loading placeholder with shimmer animation.

**Files:** Same pattern.

- [ ] **Step 1: Create `packages/core/src/css/skeleton.css`**

Copy from documents-ui. Key selectors: `.skeleton` with `data-loaded`, `data-radius`, `data-disable-animation`. Uses `::after` for shimmer gradient. Background uses `color-mix(in oklch, var(--um-default) 12%, var(--um-content2))`. Animation uses `var(--um-animation-shimmer)`.

- [ ] **Step 2: Core index.ts import, package.json export**

- [ ] **Step 3: Web Component**

`UmSkeleton` with observedAttributes: `loaded`, `radius`, `disable-animation`. Inner `<div class="skeleton">` wrapping children via `<slot>` or child node forwarding.

- [ ] **Step 4: Register, export, vite entry, vitest alias**

- [ ] **Step 5: Test**

Tests: renders skeleton div, applies radius, shows children when loaded, removes animation when disable-animation set.

- [ ] **Step 6: Framework adapters**

Props: `isLoaded?: boolean, radius?: Radius, disableAnimation?: boolean, children`

Each adapter renders:
```html
<div class="skeleton" data-loaded={isLoaded || undefined} data-radius={radius} data-disable-animation={disableAnimation || undefined}>
  {children}
</div>
```

- [ ] **Step 7: Update configs, build, commit**

---

## Task 4: Code

Inline code display with color/size variants.

- [ ] **Step 1: Create `packages/core/src/css/code.css`**

Copy from documents-ui. Class `.code` with `data-color`, `data-size`, `data-radius`. Gradient overlay, color variants via CSS custom properties.

- [ ] **Step 2-7: Follow standard pattern**

Web Component `UmCode` with observedAttributes: `color`, `size`, `radius`. Renders `<code class="code">`.

Props across adapters: `color?: SemanticColor, size?: Size, radius?: Radius, children`

- [ ] **Step 8: Commit**

---

## Task 5: Kbd

Keyboard key display.

- [ ] **Step 1: Create `packages/core/src/css/kbd.css`**

Copy from documents-ui. Class `.kbd` with `data-size`. Shadow border, monospace font.

- [ ] **Step 2-7: Follow standard pattern**

Web Component `UmKbd` with observedAttributes: `size`. Renders `<kbd class="kbd">`.

Props: `size?: Size, keys?: string[], children`. The `keys` prop renders each key as an `<abbr>` element. Key symbols mapped from KbdKey type (command→⌘, shift→⇧, etc.)

- [ ] **Step 8: Commit**

---

## Task 6: Spinner

Multi-variant loading indicator.

- [ ] **Step 1: Create `packages/core/src/css/spinner.css`**

Copy from documents-ui. Complex CSS with 6 variants (default, gradient, wave, dots, spinner, simple). Multiple keyframe animations. Color variants. Size variants with weight adjustments.

- [ ] **Step 2: Core imports and exports**

- [ ] **Step 3: Web Component `UmSpinner`**

ObservedAttributes: `variant`, `color`, `size`, `label`, `disable-animation`. Renders different DOM structures based on variant:
- default/gradient/spinner/simple: `<div class="spinner">` with pseudo-elements
- wave: adds 3 `.spinner-wave-bar` children
- dots: adds 3 `.spinner-dot` children

Plus optional `.spinner-label` when label attribute is set.

- [ ] **Step 4: Register, export, vite entry, vitest alias**

- [ ] **Step 5: Tests**

Test: renders with role="status", sets aria-label, renders wave bars for wave variant, renders dots for dots variant.

- [ ] **Step 6: Framework adapters**

Props: `variant?: SpinnerVariant, color?: SemanticColor, size?: Size, label?: string, disableAnimation?: boolean`

Adapters need conditional rendering for wave/dots sub-elements:
```
{variant === 'wave' && <><span class="spinner-wave-bar"/><span class="spinner-wave-bar"/><span class="spinner-wave-bar"/></>}
{variant === 'dots' && <><span class="spinner-dot"/><span class="spinner-dot"/><span class="spinner-dot"/></>}
{label && <span class="spinner-label">{label}</span>}
```

- [ ] **Step 7: Update configs, build, commit**

---

## Task 7: Progress

Linear progress bar.

- [ ] **Step 1: Create `packages/core/src/css/progress.css`**

Copy from documents-ui. Class `.progress` with `data-color`, `data-size`, `data-radius`, `data-striped`, `data-indeterminate`, `data-disable-animation`. Uses `--progress-value` CSS variable for indicator width. Striped gradient. Indeterminate animation.

- [ ] **Step 2-3: Core imports, Web Component**

`UmProgress` with observedAttributes: `value`, `min-value`, `max-value`, `color`, `size`, `radius`, `striped`, `indeterminate`, `label`, `value-label`, `show-value-label`, `disable-animation`.

Sets `--progress-value` CSS property based on `(value - min) / (max - min) * 100`.

DOM structure:
```html
<div class="progress" role="progressbar" aria-valuenow="..." aria-valuemin="..." aria-valuemax="...">
  <div class="progress-label-wrapper">
    <span class="progress-label">{label}</span>
    <span class="progress-value">{valueLabel}</span>
  </div>
  <div class="progress-track">
    <div class="progress-indicator" style="--progress-value: {pct}%"></div>
  </div>
</div>
```

- [ ] **Step 4-7: Tests, adapters, configs, commit**

Props: `value?: number, minValue?: number, maxValue?: number, color?: SemanticColor, size?: Size, radius?: Radius, striped?: boolean, indeterminate?: boolean, label?: string, valueLabel?: string, showValueLabel?: boolean, disableAnimation?: boolean`

---

## Task 8: ProgressCircle

Circular SVG progress.

- [ ] **Step 1: Create `packages/core/src/css/progress-circle.css`**

Copy from documents-ui. SVG-based with `.progress-circle`, `.progress-circle-track`, `.progress-circle-fill`. Color variants. Size variants. Indeterminate rotation. `stroke-dasharray`/`stroke-dashoffset` for fill level.

- [ ] **Step 2-3: Core, Web Component**

`UmProgressCircle` renders SVG circle elements. Calculates `stroke-dashoffset` from value percentage. RADIUS=16, CIRCUMFERENCE=2*PI*16.

- [ ] **Step 4-7: Tests, adapters, configs, commit**

Props: `value?: number, minValue?: number, maxValue?: number, strokeWidth?: number, color?: SemanticColor, size?: Size, indeterminate?: boolean, disableAnimation?: boolean, children`

---

## Task 9: Link

Styled anchor with color/underline variants.

- [ ] **Step 1: Create `packages/core/src/css/link.css`**

Copy from documents-ui. Class `.link` with `data-color`, `data-size`, `data-underline`, `data-block`, `data-disabled`, `data-disable-animation`. Color variants including "foreground". Underline modes. Block mode with `::after` hover background.

- [ ] **Step 2-7: Standard pattern**

Props: `href?: string, color?: LinkColor, size?: Size, underline?: LinkUnderline, block?: boolean, disabled?: boolean, external?: boolean, showAnchorIcon?: boolean, disableAnimation?: boolean, children`

External adds `target="_blank"` and `rel="noreferrer"`. Disabled sets `aria-disabled="true"`, `tabindex="-1"`, removes href.

SVG anchor icon (small external link icon) rendered when `showAnchorIcon` is true.

- [ ] **Step 8: Commit**

---

## Task 10: Checkbox

Form control with checked/indeterminate states.

- [ ] **Step 1: Create `packages/core/src/css/checkbox.css`**

Copy from documents-ui. Class `.checkbox` with `data-color`, `data-size`, `data-radius`, `data-line-through`, `data-disable-animation`. Hidden native input, visible icon wrapper with check SVG. Indeterminate state. Sizes: sm(1rem), md(1.25rem), lg(1.5rem). Color via CSS custom properties.

- [ ] **Step 2-3: Core, Web Component**

`UmCheckbox` with observedAttributes: `color`, `size`, `radius`, `line-through`, `disable-animation`, `checked`, `indeterminate`, `disabled`, `readonly`, `required`, `name`, `value`.

DOM structure:
```html
<label class="checkbox" data-color="..." data-size="...">
  <input class="checkbox-input" type="checkbox" />
  <span class="checkbox-icon-wrapper">
    <svg class="checkbox-icon">...</svg>
  </span>
  <span class="checkbox-label"><slot/></span>
</label>
```

Dispatches `um-change` event on input change.

- [ ] **Step 4-5: Tests**

Test: renders label with checkbox input, checks/unchecks, indeterminate state, disabled, line-through, custom icon.

- [ ] **Step 6: Framework adapters**

Props: `color?: SemanticColor, size?: Size, radius?: Radius, lineThrough?: boolean, disableAnimation?: boolean, name?: string, value?: string, checked?: boolean, defaultChecked?: boolean, indeterminate?: boolean, disabled?: boolean, readOnly?: boolean, required?: boolean, icon?: ReactNode/children, onChange?, children (label)`

Each adapter renders a `<label class="checkbox">` wrapping a hidden `<input type="checkbox">`, icon wrapper, and label span.

- [ ] **Step 7-8: Configs, commit**

---

## Task 11: Radio (RadioGroup + Radio)

Compound radio group component.

- [ ] **Step 1: Create `packages/core/src/css/radio.css`**

Copy from documents-ui. Classes `.radio-group` (with `data-orientation`, `data-disabled`) and `.radio` (with `data-color`, `data-size`). Radio input with `::after` dot indicator. Group layout: column default, row for horizontal.

- [ ] **Step 2-3: Core, Web Components**

Two web components: `UmRadioGroup` and `UmRadio`.

`UmRadioGroup` observedAttributes: `orientation`, `color`, `size`, `disabled`, `required`, `name`, `value`.
`UmRadio` observedAttributes: `value`, `disabled`, `description`.

DOM for UmRadio:
```html
<label class="radio" data-color="..." data-size="...">
  <input class="radio-input" type="radio" name="..." value="..." />
  <span class="radio-label-wrapper">
    <span class="radio-label"><slot/></span>
    <span class="radio-description">...</span>
  </span>
</label>
```

UmRadioGroup sets name/color/size/disabled on child UmRadio elements. Dispatches `um-change` with selected value.

- [ ] **Step 4-8: Tests, adapters, configs, commit**

Framework adapters need both RadioGroup and Radio exports:
- RadioGroup props: `name, value, defaultValue, color, size, orientation, disabled, required, onChange, children`
- Radio props: `value, disabled, description, children (label)`

---

## Task 12: Switch

Toggle switch control.

- [ ] **Step 1: Create `packages/core/src/css/switch.css`**

Copy from documents-ui. Class `.switch` with `data-color`, `data-size`, `data-disabled`, `data-readonly`, `data-disable-animation`. Hidden input, wrapper with background transition, thumb with translate on checked, thumb size increase on active press. Start/end content and thumb icon slots. CSS custom properties for dimensions per size.

- [ ] **Step 2-7: Standard compound pattern**

`UmSwitch` observedAttributes: `color`, `size`, `disable-animation`, `checked`, `disabled`, `readonly`, `required`, `name`, `value`.

DOM:
```html
<label class="switch" data-color="..." data-size="...">
  <input class="switch-input" type="checkbox" />
  <span class="switch-wrapper">
    <span class="switch-start-content">...</span>
    <span class="switch-thumb">
      <span class="switch-thumb-icon">...</span>
    </span>
    <span class="switch-end-content">...</span>
  </span>
  <span class="switch-label"><slot/></span>
</label>
```

Props: `color, size, disableAnimation, name, value, checked, defaultChecked, disabled, readOnly, required, startContent, endContent, thumbIcon, aria-label, children (label), onChange`

- [ ] **Step 8: Commit**

---

## Task 13: Slider

Range input with color variants.

- [ ] **Step 1: Create `packages/core/src/css/slider.css`**

Copy from documents-ui. Class `.slider` with `data-color`, `data-size`, `data-disabled`. CSS custom property `--slider-percent` for gradient fill. Range input styling for webkit/moz. Track and thumb. Color variants.

- [ ] **Step 2-7: Standard pattern**

`UmSlider` observedAttributes: `color`, `size`, `min`, `max`, `step`, `value`, `disabled`, `label`, `show-value`, `name`.

Props: `color, size, min, max, step, value, defaultValue, label, showValue, disabled, name, onChange`

Each adapter calculates `--slider-percent: ${((value - min) / (max - min)) * 100}%` and sets it as inline style on the input.

DOM:
```html
<div class="slider" data-color="..." data-size="..." data-disabled="...">
  <div class="slider-label-wrapper">
    <label class="slider-label">{label}</label>
    <span class="slider-value">{formatted value}</span>
  </div>
  <input class="slider-input" type="range" style="--slider-percent: {pct}%" />
</div>
```

- [ ] **Step 8: Commit**

---

## Task 14: ToggleButton (ToggleButton + ToggleButtonGroup)

Compound toggle button group.

- [ ] **Step 1: Create `packages/core/src/css/toggle-button.css`**

Copy from documents-ui. Classes `.toggle-btn` with `data-variant`, `data-color`, `data-size`, `data-selected`, `data-icon-only`, `data-disabled`, `data-disable-animation` and `.toggle-btn-group` with `data-orientation`. Variants: default, ghost. Border radius collapsing in groups (like ButtonGroup).

- [ ] **Step 2-7: Standard compound pattern**

`UmToggleButton` observedAttributes: `variant`, `color`, `size`, `selected`, `icon-only`, `disabled`, `disable-animation`. Renders `<button class="toggle-btn" aria-pressed="...">`.

`UmToggleButtonGroup` observedAttributes: `orientation`. Renders `<div class="toggle-btn-group" role="group">`.

Props:
- ToggleButton: `variant, color, size, isSelected, iconOnly, disabled, disableAnimation, onClick/onChange, children`
- ToggleButtonGroup: `orientation, children`

- [ ] **Step 8: Commit**

---

## Task 15: Update all build configs

After all 14 components are implemented, do a final pass to ensure all configs are consistent.

- [ ] **Step 1: Verify all index.ts barrel exports**

Check each package's `src/index.ts` exports all new components and their prop types.

- [ ] **Step 2: Verify all vite.config.ts entries**

Check each package's vite.config.ts has entry points for all new component files.

- [ ] **Step 3: Verify all package.json exports**

Check each package's package.json has subpath exports for all new components.

- [ ] **Step 4: Verify web register.ts**

All new web components registered.

- [ ] **Step 5: Verify web vitest.config.ts**

All new CSS aliases added.

- [ ] **Step 6: Full build**

Run: `pnpm build`
Expected: Clean build for all packages.

- [ ] **Step 7: Run all tests**

Run: `pnpm test`
Expected: All tests pass.

- [ ] **Step 8: Commit any fixes**

```bash
git commit -m "chore: finalize Phase 1 build configs and exports"
```

---

## Task 16: Update playground registry

- [ ] **Step 1: Update `playground/src/registry.ts`**

Change status from `'planned'` to `'stable'` for all Phase 1 components. Add code examples for each framework for each component.

- [ ] **Step 2: Build playground**

Run: `pnpm dev` and verify components appear in sidebar and render correctly.

- [ ] **Step 3: Commit**

```bash
git commit -m "docs: update playground registry for Phase 1 components"
```
