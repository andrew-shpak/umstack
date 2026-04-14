# library

A component library for [Remix 3](https://remix.run), built with modern CSS and zero runtime dependencies.

## Install

```bash
pnpm add library
```

## Usage

```tsx
import { Button, Input, Modal, ModalHeader, ModalBody, ModalFooter } from 'library'
import 'library/css'
```

### Button

```tsx
import { Button } from 'library'

// Setup: static config (variant, color, size)
// Props:  per-render values (disabled, loading, children)

function MyButton(handle, setup) {
  let Btn = Button(handle, { variant: 'solid', color: 'primary', size: 'md' })
  return (props) => <Btn>Save</Btn>
}
```

**Setup options:** `variant` (`solid` | `bordered` | `light` | `flat` | `faded` | `shadow` | `ghost`), `color` (`default` | `primary` | `secondary` | `success` | `warning` | `danger`), `size` (`sm` | `md` | `lg`), `radius`, `fullWidth`, `iconOnly`, `spinnerPlacement`, `disableAnimation`

**Render props:** `disabled`, `loading`, `href`, `startContent`, `endContent`, `children`, `class`, `mix`

### Input

```tsx
import { Input } from 'library'

function MyInput(handle, setup) {
  let Field = Input(handle, { variant: 'bordered', labelPlacement: 'outside' })
  return (props) => (
    <Field
      label="Email"
      placeholder="you@example.com"
      onValueChange={(v) => console.log(v)}
    />
  )
}
```

**Setup options:** `type`, `variant` (`flat` | `bordered` | `faded` | `underlined`), `color`, `size`, `radius`, `labelPlacement` (`inside` | `outside` | `outside-left`), `clearable`, `autoComplete`

**Render props:** `label`, `placeholder`, `value`, `defaultValue`, `errorMessage`, `description`, `disabled`, `readOnly`, `required`, `startContent`, `endContent`, `onValueChange`, `class`

### Modal

```tsx
import { Modal, ModalHeader, ModalBody, ModalFooter } from 'library'

function MyDialog(handle, setup) {
  let Dialog = Modal(handle, { size: 'md', backdrop: 'blur' })
  let Header = ModalHeader(handle)
  let Body = ModalBody(handle)
  let Footer = ModalFooter(handle)

  return (props) => (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <Header>Confirm</Header>
      <Body><p>Are you sure?</p></Body>
      <Footer>
        <button>Cancel</button>
        <button>OK</button>
      </Footer>
    </Dialog>
  )
}
```

**Setup options:** `size` (`xs`..`5xl` | `full`), `radius`, `placement` (`auto` | `center` | `top` | `bottom`), `shadow`, `backdrop` (`transparent` | `opaque` | `blur`), `scrollBehavior` (`normal` | `inside` | `outside`), `dismissable`, `keyboardDismissDisabled`, `hideCloseButton`, `disableAnimation`

**Render props:** `open`, `onOpenChange`, `children`, `class`

### ButtonGroup

```tsx
import { Button, ButtonGroup } from 'library'

function MyGroup(handle, setup) {
  let Group = ButtonGroup(handle, { variant: 'bordered', color: 'primary' })
  let Btn = Button(handle, { variant: 'bordered', color: 'primary' })

  return () => (
    <Group>
      <Btn>Left</Btn>
      <Btn>Center</Btn>
      <Btn>Right</Btn>
    </Group>
  )
}
```

## Modern CSS Features

The component styles use cutting-edge CSS features for smaller bundle size and better performance:

| Feature | Purpose | Spec |
|---|---|---|
| **CSS Nesting** | Scoped selectors without preprocessors | [CSS Nesting Module](https://drafts.csswg.org/css-nesting-1/) |
| **`@layer components`** | Cascade control — component styles don't fight user overrides | [CSS Cascade Layers](https://drafts.csswg.org/css-cascade-5/#layering) |
| **`color-mix(in oklch, ...)`** | Perceptually uniform color mixing for hover/focus states | [CSS Color Level 5](https://drafts.csswg.org/css-color-5/#color-mix) |
| **`@starting-style`** | Entry animations for `<dialog>` without JS | [CSS Transitions Level 2](https://drafts.csswg.org/css-transitions-2/#defining-before-change-style) |
| **`transition-behavior: allow-discrete`** | Animate `display: none` ↔ `display: block` on dialog | [CSS Transitions Level 2](https://drafts.csswg.org/css-transitions-2/#transition-behavior-property) |
| **`:has()` selector** | Parent selection for invalid/focus states | [CSS Selectors Level 4](https://drafts.csswg.org/selectors-4/#relational) |
| **`dvw` / `dvh` units** | Dynamic viewport units for mobile fullscreen modal | [CSS Values Level 4](https://drafts.csswg.org/css-values-4/#viewport-relative-lengths) |
| **`color-mix()` transparency** | Alpha channel via mixing with `transparent` | [CSS Color Level 5](https://drafts.csswg.org/css-color-5/#color-mix) |
| **Data-attribute selectors** | Variant styling via `[data-variant="solid"]` instead of class concatenation | Baseline CSS |

## Browser Compatibility Matrix

All features require modern browsers. The strictest constraint is `@starting-style` (Chrome 117+, Safari 17.5+).

### Desktop

| Browser | Minimum Version | Release Year | Engine |
|---|---|---|---|
| **Chrome** | 117+ | Sep 2023 | Blink |
| **Edge** | 117+ | Sep 2023 | Blink |
| **Firefox** | 129+ | Aug 2024 | Gecko |
| **Safari** | 17.5+ | May 2024 | WebKit |
| **Opera** | 103+ | Sep 2023 | Blink |

### Mobile

| Browser | Minimum Version | Release Year | OS |
|---|---|---|---|
| **Chrome Android** | 117+ | Sep 2023 | Android 8+ |
| **Safari iOS** | 17.5+ | May 2024 | iOS 17.5+ |
| **Samsung Internet** | 24+ | Oct 2023 | Android 8+ |
| **Firefox Android** | 129+ | Aug 2024 | Android 8+ |
| **Opera Mobile** | 78+ | Oct 2023 | Android 8+ |

### Feature Support Breakdown

| CSS Feature | Chrome | Firefox | Safari | Edge |
|---|---|---|---|---|
| Nesting | 112+ (Apr 2023) | 117+ (Aug 2023) | 17.2+ (Dec 2023) | 112+ (Apr 2023) |
| `@layer` | 99+ (Mar 2022) | 97+ (Feb 2022) | 15.4+ (Mar 2022) | 99+ (Mar 2022) |
| `color-mix()` | 111+ (Mar 2023) | 113+ (May 2023) | 16.2+ (Dec 2022) | 111+ (Mar 2023) |
| `:has()` | 105+ (Aug 2022) | 121+ (Dec 2023) | 15.4+ (Mar 2022) | 105+ (Aug 2022) |
| `@starting-style` | 117+ (Sep 2023) | 129+ (Aug 2024) | 17.5+ (May 2024) | 117+ (Sep 2023) |
| `allow-discrete` | 117+ (Sep 2023) | 129+ (Aug 2024) | 17.4+ (Mar 2024) | 117+ (Sep 2023) |
| `dvh` / `dvw` | 108+ (Dec 2022) | 100+ (May 2022) | 15.4+ (Mar 2022) | 108+ (Dec 2022) |
| Native `<dialog>` | 37+ (Aug 2014) | 98+ (Mar 2022) | 15.4+ (Mar 2022) | 79+ (Jan 2020) |

### Unsupported Browsers

The following browsers are **not supported**:

- Internet Explorer (any version)
- Chrome < 117, Firefox < 129, Safari < 17.5, Edge < 117
- iOS Safari < 17.5 (iPhone 8+ with iOS 17.5 update)
- Android WebView < 117
- KaiOS Browser, Opera Mini

### Graceful Degradation

Components remain **functional** in browsers missing `@starting-style` / `allow-discrete` — the only impact is no open/close animation on modals. All interactive behavior (click, focus, keyboard) works without these CSS features.

## Styling

Components use CSS custom properties (`--um-*`) for theming. Override them to customize:

```css
:root {
  --um-primary: oklch(0.65 0.24 265);
  --um-primary-foreground: #fff;
  --um-radius-medium: 0.5rem;
  --um-transition-duration: 200ms;
  --um-transition-easing: ease;
  --um-opacity-hover: 0.85;
  --um-opacity-disabled: 0.5;
}
```

## License

MIT
