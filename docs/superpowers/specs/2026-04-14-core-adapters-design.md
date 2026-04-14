# Core + Framework Adapters — Design Spec

**Date**: 2026-04-14
**Status**: Approved

## Overview

Restructure the library monorepo from a single Remix 3 package into a framework-agnostic core (Web Components + CSS) with idiomatic adapters for React 19, Vue 3.5+, Angular 19, SolidJS 1.9+, and Remix 3.

## Goals

- Single source of truth for component behavior and styling in `@umstack/core`
- Zero-dependency core using native Web Components (Custom Elements, light DOM)
- Idiomatic typed adapters that feel native to each framework
- Granular imports — tree-shake at the component level
- Playground showcases core visually with code examples for every framework

## Package Structure

```
packages/
  core/                    @umstack/core
    src/
      elements/
        button.ts          UmButton, UmButtonGroup
        input.ts           UmInput
        modal.ts           UmModal
        modal-header.ts    UmModalHeader
        modal-body.ts      UmModalBody
        modal-footer.ts    UmModalFooter
      css/
        button.css
        input.css
        modal.css
      types.ts
      index.ts               registers all, re-exports types
    package.json
    vite.config.ts

  react/                   @umstack/react
    src/
      button.tsx
      input.tsx
      modal.tsx
      jsx.d.ts               IntrinsicElements for um-*
      index.ts
    package.json
    vite.config.ts

  vue/                     @umstack/vue
    src/
      Button.vue
      Input.vue
      Modal.vue
      ModalHeader.vue
      ModalBody.vue
      ModalFooter.vue
      index.ts
    package.json
    vite.config.ts

  angular/                 @umstack/angular
    src/
      button.component.ts
      input.component.ts
      modal.component.ts
      modal-header.component.ts
      modal-body.component.ts
      modal-footer.component.ts
      index.ts
    package.json
    ng-package.json

  solid/                   @umstack/solid
    src/
      button.tsx
      input.tsx
      modal.tsx
      index.ts
    package.json
    vite.config.ts

  remix/                   @umstack/remix
    src/
      button.tsx
      input.tsx
      modal.tsx
      index.ts
    package.json
    vite.config.ts

  library/                 deprecated — re-exports @umstack/remix
  cli/                     unchanged

playground/                imports @umstack/core only
```

## Core: Web Components

### Strategy

- **Light DOM** — no Shadow DOM. Components manipulate their own attributes and class names directly. Existing CSS selectors (`.btn[data-variant="solid"]`) work as-is.
- **Custom Elements v1** — `connectedCallback`, `attributeChangedCallback`, `disconnectedCallback`.
- **Zero dependencies** — no framework, no runtime.

### Element Registration

| Custom Element | Class | Tag |
|---|---|---|
| Button | `UmButton` | `<um-button>` |
| ButtonGroup | `UmButtonGroup` | `<um-button-group>` |
| Input | `UmInput` | `<um-input>` |
| Modal | `UmModal` | `<um-modal>` |
| ModalHeader | `UmModalHeader` | `<um-modal-header>` |
| ModalBody | `UmModalBody` | `<um-modal-body>` |
| ModalFooter | `UmModalFooter` | `<um-modal-footer>` |

### Attribute API

**um-button**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `variant` | `solid\|bordered\|light\|flat\|faded\|shadow\|ghost` | `flat` | Visual style |
| `color` | `default\|primary\|secondary\|success\|warning\|danger` | `default` | Semantic color |
| `size` | `sm\|md\|lg` | `md` | Button size |
| `radius` | `none\|sm\|md\|lg\|full` | — | Radius override |
| `type` | `button\|submit\|reset` | `button` | Button type |
| `disabled` | boolean attr | — | Disabled state |
| `loading` | boolean attr | — | Loading state with spinner |
| `full-width` | boolean attr | — | Full width |
| `icon-only` | boolean attr | — | Square icon button |
| `href` | string | — | Renders as anchor when set |
| `disable-animation` | boolean attr | — | Disables transitions |

Children of `<um-button>` are the button content.

**um-button-group**

| Attribute | Type | Default |
|---|---|---|
| `variant` | same as button | — |
| `color` | same as button | — |
| `size` | same as button | — |
| `full-width` | boolean attr | — |

Children are `<um-button>` elements.

**um-input**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `variant` | `flat\|bordered\|faded\|underlined` | `flat` | Visual style |
| `color` | semantic color | `primary` | Focus/accent color |
| `size` | `sm\|md\|lg` | `md` | Input size |
| `radius` | radius | `md` | Radius override |
| `type` | string | `text` | Input type |
| `name` | string | — | Form field name |
| `value` | string | — | Input value |
| `placeholder` | string | — | Placeholder text |
| `label` | string | — | Label text |
| `label-placement` | `inside\|outside\|outside-left` | `inside` | Label position |
| `description` | string | — | Helper text |
| `error-message` | string | — | Error text (sets invalid state) |
| `disabled` | boolean attr | — | Disabled |
| `readonly` | boolean attr | — | Read-only |
| `required` | boolean attr | — | Required |
| `clearable` | boolean attr | present | Show clear button |
| `no-clear` | boolean attr | — | Disable clear button |
| `autocomplete` | string | `off` | Autocomplete hint |
| `minlength` | number | — | Min length |
| `maxlength` | number | — | Max length |
| `min` | string | — | Min value |
| `max` | string | — | Max value |
| `step` | string | — | Step |
| `pattern` | string | — | Validation pattern |

Events: `um-value-change` (detail: `{ value: string }`), `um-clear`.

**um-modal**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `open` | boolean attr | — | Open state |
| `size` | `xs\|sm\|md\|lg\|xl\|2xl\|3xl\|4xl\|5xl\|full` | `md` | Dialog width |
| `radius` | `none\|sm\|md\|lg` | `lg` | Border radius |
| `placement` | `auto\|center\|top\|top-center\|bottom\|bottom-center` | `auto` | Position |
| `shadow` | `none\|sm\|md\|lg` | `lg` | Box shadow |
| `backdrop` | `transparent\|opaque\|blur` | `opaque` | Backdrop style |
| `scroll-behavior` | `normal\|inside\|outside` | `normal` | Scroll strategy |
| `dismissable` | boolean attr | present | Click backdrop to close |
| `no-dismiss` | boolean attr | — | Disable backdrop dismiss |
| `no-keyboard-dismiss` | boolean attr | — | Disable Esc key |
| `hide-close-button` | boolean attr | — | Hide X button |
| `disable-animation` | boolean attr | — | No transitions |

Events: `um-open-change` (detail: `{ open: boolean }`).

Children: `<um-modal-header>`, `<um-modal-body>`, `<um-modal-footer>`.

**um-modal-header, um-modal-body, um-modal-footer**: No custom attributes. Auto-link `id` for aria from parent `<um-modal>`.

### Behavior

**UmButton** (`connectedCallback`):
1. If `href` is set, creates inner `<a class="btn">`, else sets `class="btn"` on host and `role="button"`
2. Syncs all attributes to `data-*` equivalents on the inner/host element
3. When `loading` is set: inserts `<span class="btn-spinner">`, sets `aria-busy="true"`, sets `disabled`
4. `attributeChangedCallback` re-syncs on any change

**UmInput** (`connectedCallback`):
1. Renders inner structure: `.input-wrapper` > `.input-main-wrapper` > `.input-field-wrapper` > `.input-inner-wrapper` > `<input class="input">` + clear button
2. Renders label (inside or outside field wrapper based on `label-placement`)
3. Renders helper/error text below
4. Wires `input` event on inner `<input>` and dispatches `um-value-change`
5. Clear button click clears input, dispatches `um-clear`
6. `value` attribute syncs to inner `<input>.value`

**UmModal** (`connectedCallback`):
1. Creates inner `<dialog class="modal">` wrapping children
2. Generates unique IDs for header/body aria linking
3. Sets data-attributes for size, radius, placement, etc.
4. Adds close button (unless `hide-close-button`)
5. Observes `open` attribute and calls `showModal()` / `close()` on dialog
6. Listens for `cancel` event (Esc) and dispatches `um-open-change` (unless `no-keyboard-dismiss`)
7. Listens for backdrop click and dispatches `um-open-change` (unless `no-dismiss`)

**UmModalHeader/Body/Footer** (`connectedCallback`):
1. Sets class (`modal-header`, `modal-body`, `modal-footer`)
2. Finds parent `<um-modal>`, reads generated IDs, sets own `id` for aria linking

### Granular Exports

```json
{
  "name": "@umstack/core",
  "exports": {
    ".":           "./dist/index.js",
    "./button":    "./dist/elements/button.js",
    "./input":     "./dist/elements/input.js",
    "./modal":     "./dist/elements/modal.js",
    "./css":       "./dist/core.css",
    "./css/button": "./dist/css/button.css",
    "./css/input":  "./dist/css/input.css",
    "./css/modal":  "./dist/css/modal.css"
  }
}
```

### CSS

Existing CSS files moved to `packages/core/src/css/`. No changes to selectors or layer structure. The `@layer components` and `data-*` attribute selectors remain identical.

## Framework Adapters

All adapters:
- Import `@umstack/core/<component>` + `@umstack/core/css/<component>` (granular)
- Re-export types from `@umstack/core`
- Export granularly: `@umstack/<framework>/button`, `@umstack/<framework>/input`, etc.
- Also export barrel: `@umstack/<framework>` imports everything

### React 19 (`@umstack/react`)

- Function components (no `forwardRef` — React 19 `ref` as prop)
- Props mapped to HTML attributes on `<um-*>` elements
- Custom events (`um-value-change`, `um-open-change`) via `useEffect` + `ref` on the element
- JSX IntrinsicElements declaration in `jsx.d.ts` for `um-*` tags
- Peer dep: `react >= 19`

### Vue 3.5+ (`@umstack/vue`)

- `<script setup lang="ts">` SFCs
- `defineProps` with TypeScript generics
- `defineModel()` for `v-model` on Input (`modelValue` mapped via `um-value-change`)
- `defineModel('open')` for `v-model:open` on Modal
- Vue 3.5 shorthand bindings (`:variant` = `:variant="variant"`)
- `<slot />` for children
- Peer dep: `vue >= 3.5`

### Angular 19 (`@umstack/angular`)

- Standalone components (no NgModule)
- Signal-based `input()` and `output()` functions
- `model()` for two-way binding (Input value, Modal open)
- `CUSTOM_ELEMENTS_SCHEMA` on each component
- `<ng-content />` for children
- Wrapper selector: `um-btn`, `um-inp`, `um-dlg`, etc. (avoids collision with core custom elements)
- Build: `ng-packagr`
- Peer dep: `@angular/core >= 19`

### SolidJS 1.9+ (`@umstack/solid`)

- `splitProps` for reactivity-safe prop destructuring
- Props mapped to attributes on `<um-*>` elements
- `on:um-value-change` / `on:um-open-change` for custom events
- `ref` callback for element access
- Peer dep: `solid-js >= 1.9`

### Remix 3 (`@umstack/remix`)

- Two-tier `(handle, setup) => (props) => JSX` pattern
- Setup receives static config (variant, color, size)
- Render function receives dynamic props (disabled, loading, children)
- `mix` prop passes through for Remix 3 event binding
- Peer dep: `@remix-run/component >= 0.6`

### Adapter Export Maps

Each adapter follows the same pattern:

```json
{
  "exports": {
    ".":        "./dist/index.js",
    "./button": "./dist/button.js",
    "./input":  "./dist/input.js",
    "./modal":  "./dist/modal.js"
  }
}
```

### Dependency Graph

```
@umstack/react   -+
@umstack/vue     -+
@umstack/angular -+--> @umstack/core
@umstack/solid   -+
@umstack/remix   -+
```

| Package | Peer deps | Deps |
|---|---|---|
| `@umstack/core` | — | — |
| `@umstack/react` | `react >= 19` | `@umstack/core` |
| `@umstack/vue` | `vue >= 3.5` | `@umstack/core` |
| `@umstack/angular` | `@angular/core >= 19` | `@umstack/core` |
| `@umstack/solid` | `solid-js >= 1.9` | `@umstack/core` |
| `@umstack/remix` | `@remix-run/component >= 0.6` | `@umstack/core` |

## Playground

### Overview

The playground imports `@umstack/core` directly — no framework dependency. Previews use plain DOM with web component tags.

### Global Framework Selector

A framework picker in the topbar: **Core | React | Vue | Angular | Solid | Remix**. Selection persists in `localStorage`. Switching the framework updates all code examples across every component page.

### Component Page Layout

1. **Header** — component name, category, status badge
2. **Preview** — visual showcase of all variants, colors, sizes, states (renders `<um-*>` elements via DOM)
3. **Code** — example block showing usage in the selected framework
4. **Props** — table of attributes/props

### Registry Changes

Each registry entry gets an `examples` field:

```ts
interface ComponentEntry {
  name: string
  slug: string
  category: string
  description: string
  status: 'stable' | 'beta' | 'planned'
  props?: PropEntry[]
  examples?: Record<Framework, string>
}

type Framework = 'core' | 'react' | 'vue' | 'angular' | 'solid' | 'remix'
```

### Preview Rendering

Showcases render web component tags directly into the container DOM. Modal preview adds event listeners after render for open/close triggers.

## Build and CI/CD

### Build Order

1. `@umstack/core` (no deps)
2. All adapters in parallel (depend on core)
3. Playground (depends on core)

### Root Scripts

```json
{
  "scripts": {
    "build": "pnpm --filter @umstack/core build && pnpm -r --filter '!@umstack/core' run build",
    "dev": "pnpm --filter playground dev",
    "typecheck": "pnpm -r run typecheck",
    "test": "pnpm -r run test"
  }
}
```

### CI Workflow

Runs on push to main and all PRs: typecheck, build, test, e2e.

### CD Workflow

Triggers on `v*` tags. Publishes all `@umstack/*` packages to npm. Requires `NPM_TOKEN` secret.

## Testing

| Package | Tool | Strategy |
|---|---|---|
| `@umstack/core` | Vitest | Instantiate elements, assert attributes, dispatch events, check DOM mutations |
| `@umstack/react` | Vitest + React Testing Library | Render components, assert props map to attributes, test event callbacks |
| `@umstack/vue` | Vitest + Vue Test Utils | Mount components, assert props/emits, test v-model |
| `@umstack/angular` | Vitest + Angular TestBed | Create components, test signal inputs/outputs |
| `@umstack/solid` | Vitest + Solid Testing Library | Render components, assert reactivity |
| `@umstack/remix` | Vitest + mock Handle | Call component functions, assert VNode output (existing pattern) |
| Playground | Playwright | E2E against dev server |

## Migration Path

1. Build `@umstack/core` with all 3 components
2. Build all 5 framework adapters
3. Update playground to use core + framework code tabs
4. Update `packages/library` to re-export `@umstack/remix` (backwards compat)
5. Update CI/CD workflows
6. Update root `package.json` scripts

## Browser Support

Same as current — determined by modern CSS features in core:

- Chrome 117+ (Sep 2023)
- Firefox 129+ (Aug 2024)
- Safari 17.5+ (May 2024)
- Edge 117+ (Sep 2023)

Custom Elements v1 is supported in all these browsers.
