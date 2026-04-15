# Component Migration: documents-ui to umstack/library

**Date:** 2026-04-15
**Source:** `/Users/andrewshpak/Workspace/Github/documents-ui/app/shared/ui/`
**Destination:** `/Users/andrewshpak/Workspace/Github/umstack/library/packages/`

## Overview

Migrate all ~46 shared UI primitives (plus ~35 compound sub-components) from the documents-ui Remix app into the umstack multi-framework component library. Each component gets:

1. CSS in `@umstack/core` (data-attribute selectors, `@layer components`)
2. Types in `@umstack/core`
3. Web Component in `@umstack/web`
4. Framework adapters: React, Vue, Angular, Solid, Remix, Svelte

## Architecture

### CSS Strategy

- Extract each component's CSS from `app/shared/ui/<component>/<component>.css`
- Adapt selectors to umstack naming (`.btn`, `.checkbox`, `.tabs`, etc.)
- All CSS custom properties already use `--um-*` namespace (no renaming needed)
- Place in `packages/core/src/css/<component>.css`
- Add subpath export `./css/<component>` in core's package.json
- All CSS lives in `@layer components`

### Type Strategy

- Add shared type unions to `packages/core/src/types.ts`
- Per-component prop interfaces live in each adapter package (framework-specific)
- documents-ui Setup types become the data-attribute prop types
- documents-ui Props types become the runtime/event prop types

### Adapter Pattern

Every adapter follows the patterns established by Button/Input/Modal:

| Framework | File naming | Pattern |
|-----------|------------|---------|
| Web | `um-<component>.ts` | `class Um<Component> extends HTMLElement` with observedAttributes, connectedCallback, attributeChangedCallback |
| React | `<component>.tsx` | Functional component, Props interface, data-attrs on native HTML, useRef/useCallback |
| Vue | `<Component>.vue` | `<script setup>`, defineProps/withDefaults, computed, template |
| Angular | `<component>.component.ts` | `@Component` standalone, signal `input()`, `computed()`, `[attr.data-*]` |
| Solid | `<component>.tsx` | splitProps, createSignal/createEffect, data-attrs |
| Remix | `<component>.tsx` | `Component(handle, setup) => (props) => JSX` factory |
| Svelte | `<Component>.svelte` | `$props()`, `$derived`, `$bindable`, `$effect`, `{#if}` |

### Build Changes Per Package

1. **vite.config.ts** — add entry points for each new component
2. **package.json** — add subpath exports (`./checkbox`, `./tabs`, etc.)
3. **src/index.ts** — re-export all new components

---

## Component Inventory

### Category 1: Form Controls (12 components)

#### 1.1 Textarea

- **CSS class:** `.textarea-wrapper`
- **Data attrs:** variant, color, size, radius, label-placement, disabled, required, invalid
- **Variants:** flat | bordered | faded | underlined
- **Props:** name, value, defaultValue, placeholder, label, description, errorMessage, rows, disabled, readOnly, required, minLength, maxLength, clearable, startContent, endContent, onValueChange
- **CSS features:** `field-sizing: content`, clear button visibility via `:not(:placeholder-shown)`
- **Notes:** Reuses Input CSS patterns. Clear button same SVG as Input.

#### 1.2 Select

- **CSS class:** `.select-wrapper`
- **Data attrs:** variant, color, size, radius, label-placement, disabled, required, invalid, has-value
- **Variants:** flat | bordered | faded | underlined
- **Props:** name, label, placeholder, description, errorMessage, value, defaultValue, options (SelectOption[]), disabled, required, clearable, onSelectionChange
- **SelectOption type:** `{ value: string; label: string; disabled?: boolean }`
- **CSS features:** CSS Anchor Positioning (`position-area: block-end span-inline-end`, `position-try-fallbacks: flip-block`), `anchor-size(inline)` for width
- **Dependencies:** Popover pattern for listbox overlay
- **Keyboard:** ArrowUp/Down, Enter, Escape, Home/End

#### 1.3 Checkbox

- **CSS class:** `.checkbox`
- **Data attrs:** color, size, radius, line-through, disable-animation
- **Props:** name, value, checked, defaultChecked, indeterminate, icon, disabled, readOnly, required, children (label)
- **Sizes:** sm (1rem) | md (1.25rem) | lg (1.5rem)
- **CSS features:** `:indeterminate` pseudo-class, line-through on label when checked

#### 1.4 RadioGroup + Radio

- **CSS classes:** `.radio-group`, `.radio`
- **RadioGroup data attrs:** orientation, disabled
- **Radio data attrs:** color, size
- **RadioGroup props:** name, value, defaultValue, disabled, required, orientation, children
- **Radio props:** name, value, checked, defaultChecked, description, disabled, required, children (label)
- **CSS features:** `::after` pseudo-element for checked indicator, inset: 3px

#### 1.5 Switch

- **CSS class:** `.switch`
- **Data attrs:** color, size, disabled, readonly, disable-animation
- **Props:** id, name, value, checked, defaultChecked, disabled, readOnly, required, startContent, endContent, thumbIcon, aria-label, children (label)
- **Sizes:** sm (2.5rem/1.5rem) | md (3rem/1.75rem) | lg (3.5rem/2rem)
- **CSS features:** Thumb translation on checked, active thumb size increase (+0.25rem), icon opacity/scale transitions

#### 1.6 NumberInput

- **CSS class:** `.number-input-wrapper`
- **Data attrs:** variant, color, size, radius, label-placement, disabled, required, invalid
- **Variants:** flat | bordered | faded | underlined
- **Props:** name, value, defaultValue, min, max, step, placeholder, label, description, errorMessage, disabled, readOnly, required, clearable, hideStepper, startContent, endContent, onValueChange
- **CSS features:** Stepper buttons with increment/decrement arrows

#### 1.7 DatePicker

- **CSS class:** `.date-picker-wrapper`
- **Data attrs:** color, size, radius
- **Props:** name, value, defaultValue, min, max, placeholder, label, description, errorMessage, disabled, required, clearable, onValueChange
- **CSS features:** Calendar popover via CSS Anchor Positioning, day grid, today/selected/outside/disabled day states
- **Returns:** date string "YYYY-MM-DD"

#### 1.8 Upload

- **CSS class:** `.upload-wrapper`
- **Data attrs:** dragging, disabled, required, invalid
- **Props:** name, label, description, errorMessage, placeholder, hint, accept, multiple, maxSize, maxFiles, disabled, required, onFilesChange
- **CSS features:** Dashed border dropzone, drag state color change, file list with remove buttons

#### 1.9 Autocomplete

- **CSS class:** `.autocomplete-wrapper`
- **Data attrs:** variant, color, size, radius, label-placement
- **Props:** name, value, defaultValue, placeholder, label, description, errorMessage, disabled, readOnly, required, items (AutocompleteItem[]), clearable, emptyContent, startContent, endContent, onSelectionChange, onInputChange
- **AutocompleteItem type:** `{ value: string; label: string; description?: string; disabled?: boolean }`
- **Dependencies:** Input + Popover/Listbox patterns
- **Keyboard:** ArrowUp/Down, Enter, Escape

#### 1.10 InputOTP

- **CSS class:** `.input-otp`
- **Data attrs:** color, size
- **Props:** value, defaultValue, length, disabled, readOnly, onChange
- **CSS features:** Individual digit cells, auto-focus next on entry

#### 1.11 Slider

- **CSS class:** `.slider`
- **Data attrs:** color, size, disabled
- **Props:** id, name, value, defaultValue, min, max, step, label, showValue, disabled, onChange
- **CSS features:** `--slider-percent` custom property for gradient background, webkit/moz thumb styling

#### 1.12 ToggleButton + ToggleButtonGroup

- **CSS classes:** `.toggle-btn`, `.toggle-btn-group`
- **ToggleButton data attrs:** variant, color, size, selected, icon-only
- **Group data attrs:** orientation
- **Props:** isSelected, onChange, disabled, children
- **Variants:** default | ghost
- **CSS features:** Radius collapsing in groups (like ButtonGroup)

---

### Category 2: Layout & Data Display (14 components)

#### 2.1 Card + CardHeader + CardBody + CardFooter

- **CSS class:** `.card`
- **Data attrs:** radius, shadow, full-width, hoverable, pressable, blurred, disabled, disable-animation, footer-blurred
- **CardRadius:** none | sm | md | lg
- **Props:** disabled, children
- **CSS features:** Pressable scale(0.97), blurred backdrop-filter, border via color-mix, footer blur overlay

#### 2.2 Avatar + AvatarGroup

- **CSS class:** `.avatar`, `.avatar-group`
- **Data attrs:** color, size, radius, bordered, disabled
- **Sizes:** sm (2rem) | md (2.5rem) | lg (3.5rem)
- **Props:** src, alt, name, icon, fallback, disabled
- **Sub-elements:** `.avatar-img`, `.avatar-fallback`, `.avatar-name`, `.avatar-icon`, `.avatar-status`
- **CSS features:** Overlap in group (-0.5rem), grid mode, status indicator (online/offline/busy/away)

#### 2.3 Badge

- **CSS class:** `.badge-wrapper`, `.badge`
- **Data attrs:** color, variant, size, invisible, one-char, dot, show-outline, placement, shape, disable-animation
- **Variants:** solid | flat | faded | shadow
- **Placements:** top-right | top-left | bottom-right | bottom-left
- **Shapes:** circle | rectangle
- **Props:** content, invisible, dot, showOutline, children (wrapped element)
- **CSS features:** Spring animation (cubic-bezier), invisible scale(0)/opacity(0)

#### 2.4 Chip

- **CSS class:** `.chip`
- **Data attrs:** color, variant, size, radius, disabled, one-char, closeable
- **Variants:** solid | bordered | light | flat | faded | shadow | dot
- **Sizes:** sm (1.5rem) | md (1.75rem) | lg (2rem)
- **Props:** icon, avatar, startContent, endContent, onClose, children
- **Sub-elements:** `.chip-content`, `.chip-dot`, `.chip-avatar`, `.chip-close`

#### 2.5 Table (complex)

- **CSS class:** `.table-root`
- **Data attrs:** layout, striped, compact, sticky-header
- **Sub-components (10+):**
  - Table, TableScrollContainer, TableContent, TableHeader, TableColumn, TableBody, TableRow, TableCell, TableFooter, TableLoadMore
- **TableColumn props:** allowsSorting, pinned (left/right), width, minWidth, maxWidth, colSpan, rowSpan
- **TableRow props:** selected, disabled, grouped, hovered
- **TableCell props:** pinned, colSpan, rowSpan
- **CSS features:** Pinned columns with `--pin-offset`, selection/hover/drag states, sticky header

#### 2.6 Divider

- **CSS class:** `.divider`
- **Data attrs:** orientation, color
- **Orientations:** horizontal | vertical
- **Props:** orientation
- **CSS features:** flex-shrink: 0, vertical self-stretch

#### 2.7 Spacer

- **CSS class:** `.spacer`
- **CSS vars:** `--spacer-x`, `--spacer-y`
- **Data attrs:** inline
- **Props:** x, y, inline

#### 2.8 Skeleton

- **CSS class:** `.skeleton`
- **Data attrs:** loaded, radius, disable-animation
- **Props:** isLoaded, children
- **CSS features:** `::after` shimmer gradient animation, `var(--um-animation-shimmer)`

#### 2.9 Image

- **CSS class:** `.img-frame`, `.img`
- **Data attrs:** shadow, radius, loading, loaded
- **Props:** src, alt, fallback, shadow, radius
- **CSS features:** Fade-in on load, blur placeholder, shimmer on loading

#### 2.10 User

- **CSS class:** `.user`
- **Props:** name, email, description, avatarProps
- **Sub-elements:** `.user-body`, `.user-name`, `.user-description`
- **Notes:** Composes Avatar internally

#### 2.11 Code

- **CSS class:** `.code`
- **Data attrs:** color, size, radius
- **Props:** children
- **CSS features:** Linear gradient overlay

#### 2.12 Snippet

- **CSS class:** `.snippet`
- **Data attrs:** color, variant, size, radius
- **Variants:** flat | solid | bordered | shadow
- **Props:** code, hideSymbol, children
- **CSS features:** Copy button with icon swap animation
- **Requires:** Clipboard API for copy functionality

#### 2.13 Kbd

- **CSS class:** `.kbd`
- **Data attrs:** size
- **Props:** keys (string[])
- **CSS features:** Shadow border, fixed monospace font

#### 2.14 ScrollShadow

- **CSS class:** `.scroll-shadow`
- **Data attrs:** size, orientation, scroll (start/end/both)
- **Props:** hideScrollBar, offset, size, orientation, children
- **CSS features:** mask-image gradients for fade effect

---

### Category 3: Overlays & Navigation (10 components)

#### 3.1 Popover (foundation component)

- **CSS class:** `.popover-trigger`, `.popover`, `.popover-arrow`
- **Data attrs:** placement, disable-animation
- **Props:** id, open, defaultOpen, onOpenChange, onClose, trigger, showArrow, placement, role, children
- **CSS features:** `:popover-open` pseudo-class, CSS Anchor Positioning, arrow rotation
- **Notes:** MUST be migrated first — Select, Autocomplete, Dropdown, Tooltip depend on it

#### 3.2 Tooltip

- **CSS class:** `.tooltip-trigger`, `.tooltip`, `.tooltip-content`, `.tooltip-arrow`
- **Data attrs:** color, radius, placement, disable-animation
- **TooltipPlacement:** 12 options (top/bottom/left/right × start/center/end)
- **Props:** content, isDisabled, delay, closeDelay, showArrow, placement, children
- **CSS features:** CSS Anchor Positioning with flip fallbacks, spring easing animation

#### 3.3 Dropdown + DropdownItem

- **CSS class:** `.dropdown`
- **Props:** trigger, open, defaultOpen, onOpenChange, children
- **DropdownItem data attrs:** active, disabled, danger
- **CSS features:** Popover-based overlay

#### 3.4 Drawer + DrawerHeader + DrawerBody + DrawerFooter

- **CSS class:** `.drawer` (native `<dialog>`)
- **Data attrs:** placement, size, disable-animation
- **DrawerPlacement:** left | right | top | bottom
- **DrawerSize:** sm (16rem) | md (24rem) | lg (32rem) | xl (40rem) | full
- **Props:** open, onOpenChange, onClose, dismissable, hideCloseButton, children
- **CSS features:** `translate` animation with `@starting-style`, backdrop overlay
- **Notes:** Very similar to Modal pattern — reuses dialog open/close logic

#### 3.5 AlertDialog + sub-components

- **CSS class:** `.alert-dialog` (native `<dialog>`)
- **Data attrs:** size, placement, backdrop
- **AlertDialogSize:** xs | sm | md | lg
- **Props:** open, onOpenChange, children
- **Sub-components:** AlertDialogHeader, AlertDialogHeading, AlertDialogBody, AlertDialogFooter, AlertDialogIcon
- **AlertDialogIcon:** status prop (SemanticColor) for colored circular icon
- **CSS features:** `@starting-style` animations, like Modal

#### 3.6 Tabs + TabList + Tab + TabPanel

- **CSS class:** `.tabs`
- **Data attrs:** variant, color, size, radius, full-width
- **TabsVariant:** solid | bordered | light | underlined
- **Props:** selectedKey, defaultSelectedKey, onSelectionChange, children
- **Tab props:** id, selected, disabled
- **TabPanel props:** id, hidden
- **Sub-elements:** `.tabs-list`, `.tab`, `.tab-cursor`, `.tab-panel`
- **CSS features:** Animated cursor underline, vertical support, keyboard navigation (ArrowLeft/Right, Home, End)

#### 3.7 Accordion + AccordionItem

- **CSS class:** `.accordion`
- **Data attrs:** variant, show-divider, compact, disable-animation
- **AccordionVariant:** light | bordered | shadow | splitted
- **Props:** selectedKeys, defaultSelectedKeys, onSelectionChange, selectionMode (single/multiple), children
- **AccordionItem:** title, subtitle, indicator icon, disabled, open
- **CSS features:** Height animation with `interpolate-size: allow-keywords`, icon rotation on open
- **HTML:** Uses `<details>` element for native expand/collapse

#### 3.8 Breadcrumbs + BreadcrumbItem

- **CSS class:** `.breadcrumbs`
- **Data attrs:** size, radius, color, underline
- **Props:** separator, maxItems, itemsBeforeCollapse, itemsAfterCollapse, children
- **BreadcrumbItem props:** href, icon, isCurrent, disabled
- **CSS features:** Current item bold + cursor default, non-current in muted color

#### 3.9 Navbar + sub-components

- **CSS class:** `.navbar`
- **Data attrs:** position, bordered, blurred, hide-on-scroll, max-width
- **NavbarMaxWidth:** sm | md | lg | xl | 2xl | full
- **Props:** onMenuOpenChange, children
- **Sub-components:** NavbarBrand, NavbarContent, NavbarItem, NavbarMenuToggle, NavbarMenu
- **CSS features:** Sticky positioning, blur backdrop, mobile menu toggle, responsive content hiding

#### 3.10 Link

- **CSS class:** `.link`
- **Data attrs:** color, size, underline, block, disable-animation
- **LinkColor:** primary | secondary | success | warning | danger | foreground
- **LinkUnderline:** none | always | hover | active | focus
- **Props:** href, disabled, external, showAnchorIcon, children
- **CSS features:** Block mode with hover background

---

### Category 4: Feedback & Specialized (10 components)

#### 4.1 Alert

- **CSS class:** `.alert`
- **Data attrs:** variant, color, radius, dismissible, dismissing, dismissed
- **AlertVariant:** solid | bordered | flat | faded
- **Props:** title, icon, onDismiss, children
- **Sub-elements:** `.alert-icon`, `.alert-body`, `.alert-title`, `.alert-description`, `.alert-close`
- **CSS features:** Dismiss animation (translateX + opacity)

#### 4.2 Spinner

- **CSS class:** `.spinner`
- **Data attrs:** variant, color, size, disable-animation
- **SpinnerVariant:** default | gradient | spinner | simple | wave | dots
- **Props:** label
- **Sub-elements:** `.spinner-wave-bar`, `.spinner-dot`
- **CSS features:** Multiple animation types, mask for gradient effect, nth-child delays

#### 4.3 Progress

- **CSS class:** `.progress`
- **Data attrs:** color, size, radius, striped, indeterminate, disable-animation
- **Props:** value, minValue, maxValue, label, valueLabel, showValueLabel
- **CSS var:** `--progress-value` for indicator width
- **CSS features:** Striped gradient, indeterminate animation

#### 4.4 ProgressCircle

- **CSS class:** `.progress-circle`
- **Data attrs:** color, size, indeterminate, disabled
- **Props:** value, minValue, maxValue, strokeWidth
- **CSS features:** SVG stroke animation, spin keyframes

#### 4.5 Listbox + ListboxItem + ListboxSection

- **CSS class:** `.listbox`
- **Data attrs on item:** selected, active, disabled
- **Props:** selectionMode, selectedKeys, defaultSelectedKeys, onSelectionChange, children
- **ListboxItem props:** description, startContent, endContent, selected, active, disabled
- **ListboxSection props:** title, children

#### 4.6 Menu + MenuItem + MenuSection + MenuDivider

- **CSS class:** `.menu`
- **Data attrs on item:** active, selected, disabled, danger
- **Props:** selectedKeys, defaultSelectedKeys, onSelectionChange, onAction, children
- **MenuItem props:** icon, shortcut, description, disabled, danger

#### 4.7 Toast + ToastRegion

- **CSS class:** `.toast`
- **Toast props:** title, description, type (success/error/warning/info), duration, onDismiss
- **ToastRegion:** Global container for stacking toasts
- **CSS features:** Auto-dismiss timer, stacking animation, swipe-to-dismiss
- **Notes:** Requires a global toast store/manager pattern per framework

#### 4.8 Form + FormGroup

- **CSS class:** `.form`
- **Props:** onSubmit, method, children
- **FormGroup props:** children
- **Notes:** Semantic wrapper, minimal styling

#### 4.9 Toolbar

- **CSS class:** `.toolbar`
- **Data attrs:** orientation
- **Props:** orientation, children
- **Notes:** Button container, minimal styling

#### 4.10 Ripple

- **CSS class:** `.ripple`
- **Props:** isDisabled, onClear
- **CSS features:** Absolute positioned expanding circle animation
- **Notes:** Utility effect component, attaches to parent

---

## New Core Types

Added to `packages/core/src/types.ts`:

```typescript
// Card
export type CardRadius = 'none' | 'sm' | 'md' | 'lg';

// Tabs
export type TabsVariant = 'solid' | 'bordered' | 'light' | 'underlined';

// Alert
export type AlertVariant = 'solid' | 'bordered' | 'flat' | 'faded';

// Chip
export type ChipVariant = 'solid' | 'bordered' | 'light' | 'flat' | 'faded' | 'shadow' | 'dot';

// Badge
export type BadgeVariant = 'solid' | 'flat' | 'faded' | 'shadow';
export type BadgePlacement = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
export type BadgeShape = 'circle' | 'rectangle';

// Toggle
export type ToggleVariant = 'default' | 'ghost';

// Snippet
export type SnippetVariant = 'flat' | 'solid' | 'bordered' | 'shadow';

// Link
export type LinkColor = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'foreground';
export type LinkUnderline = 'none' | 'always' | 'hover' | 'active' | 'focus';

// Drawer
export type DrawerSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';
export type DrawerPlacement = 'left' | 'right' | 'top' | 'bottom';

// Shared
export type Orientation = 'horizontal' | 'vertical';

// Spinner
export type SpinnerVariant = 'default' | 'gradient' | 'spinner' | 'simple' | 'wave' | 'dots';

// Accordion
export type AccordionVariant = 'light' | 'bordered' | 'shadow' | 'splitted';

// Selection
export type SelectionMode = 'single' | 'multiple';

// Table
export type TableLayout = 'auto' | 'fixed';

// Navbar
export type NavbarMaxWidth = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';

// Tooltip
export type TooltipPlacement = 'top' | 'top-start' | 'top-end' | 'bottom' | 'bottom-start' | 'bottom-end' | 'left' | 'left-start' | 'left-end' | 'right' | 'right-start' | 'right-end';

// Breadcrumbs
export type BreadcrumbUnderline = 'always' | 'hover' | 'active' | 'focus';
```

## Dependency Graph

```
Popover (foundation)
  ├── Select
  ├── Autocomplete
  ├── Dropdown
  ├── Tooltip
  └── DatePicker

Modal (existing)
  ├── Drawer (same dialog pattern)
  └── AlertDialog (same dialog pattern)

Input (existing)
  ├── Textarea (shared CSS patterns)
  ├── NumberInput (input wrapper variant)
  └── DatePicker (input + calendar)

Avatar
  └── User (composes Avatar)

Listbox
  ├── Select (uses listbox for options)
  ├── Autocomplete (uses listbox for results)
  └── Menu (similar list pattern)
```

## Migration Order

### Phase 1: Leaf components (no dependencies)
Checkbox, Radio, Switch, Slider, ToggleButton, Divider, Spacer, Skeleton, Code, Kbd, Link, Spinner, Progress, ProgressCircle, Form, Toolbar, Ripple

### Phase 2: Standalone complex
Textarea, Card, Avatar, Badge, Chip, Image, ScrollShadow, Alert, Upload, InputOTP, NumberInput, Breadcrumbs, Accordion, Tabs, Table, User, Snippet, Navbar

### Phase 3: Popover-dependent
Popover, then: Tooltip, Dropdown, Select, Autocomplete, DatePicker

### Phase 4: Dialog-dependent
Drawer, AlertDialog, Listbox, Menu, Toast

## Testing Strategy

- Web component tests in `packages/web/src/__tests__/` (Vitest + jsdom) for every component
- Follow existing test patterns: DOM structure, attribute syncing, events, accessibility
- Playground previews for visual verification
- Typecheck all adapter packages

## Excluded from Scope

- Feature/domain components (DocumentForm, SignModal, etc.)
- Form field wrappers (TextField, SelectField, etc.)
- DataTable (TanStack Table wrapper — too opinionated for a design system)
- RichEditor (TipTap dependency — separate package consideration)
- ColorPicker (complex multi-part — defer to later)
- Calendar (standalone — DatePicker includes inline calendar)
- ThemeToggle, HelpButton, LanguageSwitcher, ProductTour, SearchModal (app-level, not primitives)
- UnsavedChanges, DnD (behavioral utilities, not UI components)
