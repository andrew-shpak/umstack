# Shared CSS and themes

## Global setup

For an app bundler that handles CSS imports:

```ts
import '@umstack/core/css'
```

This stylesheet includes the shared theme, animations, and component styles. It does not include the separate preflight reset. Import `@umstack/core/css/preflight` only when the application's reset strategy calls for it.

For selective styles, use the public exports needed by the selected components:

```ts
import '@umstack/core/css/theme'
import '@umstack/core/css/animations'
import '@umstack/core/css/button'
import '@umstack/core/css/ripple'
```

Adapters also import supporting component CSS. Inspect the selected component's source before assuming a single CSS file is sufficient. Importing the complete CSS entry is the simpler baseline when bundle optimization is not part of the task.

## Theme selection

The shared theme defines `--um-*` CSS custom properties. Select the theme with an attribute or class on the application root:

```html
<html data-theme="dark">
```

Supported selectors include `[data-theme="light"]`, `[data-theme="dark"]`, `.light`, and `.dark`. Override tokens in a scoped rule loaded after the theme:

```css
.customer-portal {
  --um-primary: #075fcc;
  --um-primary-foreground: #fff;
}
```

Inspect component CSS for the tokens it consumes; some variants use shade tokens such as `--um-primary-600` instead of the base semantic token. Maintain sufficient contrast across enabled, hover, disabled, and focus states.

## Cascade and component state

Theme rules live in `@layer base`, while component rules use `@layer components`. Unlayered app rules take precedence over normal layered rules. Investigate broad application selectors before increasing specificity or adding `!important`.

Native adapter elements use shared classes and state attributes, for example `.btn[data-variant="solid"][data-color="primary"]`. Supply public props or attributes to set component state rather than manually toggling implementation attributes on inner elements.

The Web Components use light DOM, so application CSS can reach the native elements inside their `um-*` hosts. Do not rely on a shadow root or CSS `::part` API.
