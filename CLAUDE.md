# umstack

A multi-framework component library with a shared CSS core.

## Project Structure

pnpm workspace monorepo:

- `packages/core/` — `@umstack/core`: shared types, `cls()` utility, CSS. Zero framework deps.
- `packages/web/` — `@umstack/web`: Web Components (Custom Elements, light DOM). Depends on core.
- `packages/react/` — `@umstack/react`: React 19 adapter (native HTML, ref as prop)
- `packages/vue/` — `@umstack/vue`: Vue 3.5+ adapter (SFCs, defineModel, script setup)
- `packages/angular/` — `@umstack/angular`: Angular 19 adapter (standalone, signal inputs)
- `packages/solid/` — `@umstack/solid`: SolidJS 1.9+ adapter (splitProps, no destructuring)
- `packages/remix/` — `@umstack/remix`: Remix 3 adapter (two-tier handle pattern)
- `packages/svelte/` — `@umstack/svelte`: Svelte 5 adapter (runes, $bindable, $effect)
- `packages/cli/` — CLI tool for adding components
- `playground/` — docs site using `@umstack/web` with framework code selector

## Architecture

- **Core** = types + CSS only (+ `cls()` utility). All CSS uses `@layer components` with `data-*` attribute selectors.
- **Adapters render native HTML** (`<button class="btn" data-variant="solid">`) — NOT web components.
- **Web package** is separate — Custom Elements for vanilla HTML/JS usage.
- Adapters import `@umstack/core/css/button` etc. for CSS side-effects and types from `@umstack/core`.

## CSS Pattern

Components styled via CSS classes + data-attributes:
```css
.btn[data-variant="solid"][data-color="primary"] { ... }
```

Theme via `--um-*` custom properties. Uses modern CSS: `@layer`, `color-mix()`, `@starting-style`, nesting, `:has()`.

## Commands

```bash
pnpm build                    # Build core first, then all packages
pnpm dev                      # Start playground dev server
pnpm typecheck                # Type-check all packages
pnpm test                     # Run unit tests (Vitest)
pnpm test:e2e                 # Run E2E tests (Playwright)
```

## Build Order

Core must build before adapters: `pnpm --filter @umstack/core build && pnpm -r ...`

Core build copies individual CSS files to dist: `tsgo --emitDeclarationOnly && vite build && cp src/css/*.css dist/`

## Key Gotchas

- `tsconfig.base.json` has `jsxImportSource: @remix-run/component` — non-Remix packages must use their own tsconfig or override jsx settings
- CSS is in `@layer components` which has LOWER cascade priority than unlayered styles — consuming apps must scope their button/input styles to avoid overriding library CSS
- Web component tests need resolve aliases in vitest.config for `@umstack/core/css/*` paths
- Remix 3's `on()` has limited `ElementEventMap` — events like click, input, keydown need `addEventListener` via `ref()` instead
- Boolean HTML attributes: pass `value || undefined` in JSX to avoid rendering `="false"`
- Angular 19 uses `@if`/`@for` control flow, NOT `*ngIf`/`*ngFor` (no `@angular/common` needed)
- Vue SFCs must explicitly import `computed`, `ref`, `watch` from 'vue' in `<script setup>`

## Components (46 components + sub-components)

### Form Controls
Button, ButtonGroup, Input, Textarea, Select, Checkbox, RadioGroup+Radio, Switch, NumberInput, DatePicker, Upload, Autocomplete, InputOTP, Slider, ToggleButton+ToggleButtonGroup

### Layout & Data Display
Card+CardHeader/CardBody/CardFooter, Avatar+AvatarGroup, Badge, Chip, Table (7 sub-components), Divider, Spacer, Skeleton, Image, User, Code, Snippet, Kbd, ScrollShadow

### Overlays & Navigation
Modal+ModalHeader/ModalBody/ModalFooter, Drawer+DrawerHeader/DrawerBody/DrawerFooter, AlertDialog (6 sub-components), Popover, Tooltip, Dropdown+DropdownItem, Tabs+TabList/Tab/TabPanel, Accordion+AccordionItem, Breadcrumbs+BreadcrumbItem, Navbar (6 sub-components), Link

### Feedback
Alert, Spinner, Progress, ProgressCircle, Listbox+ListboxItem/ListboxSection, Menu+MenuItem/MenuSection/MenuDivider, Toast+ToastRegion

## CI/CD

- **CI** (`.github/workflows/ci.yml`): typecheck + build + test + e2e on push/PR
- **CD** (`.github/workflows/publish.yml`): publishes all `@umstack/*` packages on `v*` tags

## Dependencies

- Core: zero deps
- Adapters: `@umstack/core` as dep, framework as peer dep
- Web: `@umstack/core` as dep

## Publishing

```bash
git tag v0.1.0
git push --tags
```

## Testing

- **Web component tests** (Vitest + jsdom): `packages/web/src/__tests__/` — 416 tests across 43 files
- **Playground** (Playwright): `e2e/` at repo root
- Adapters: typecheck + build verification (framework-specific test utils can be added)
