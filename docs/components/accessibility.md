# Accessibility

All component families share the keyboard-focus and forced-colors baseline in
`@umstack/core/css/a11y`. The aggregate `@umstack/core/css` and core runtime entry
include it. Applications importing only individual CSS files should also import:

```ts
import '@umstack/core/css/a11y'
```

This baseline covers actions, form controls, collections, navigation, overlays,
feedback, and layout components. It preserves native elements and existing
keyboard controllers. Decorative layout elements do not need artificial ARIA
roles or labels.

## Names and descriptions

Prefer visible text and associated labels. Icon-only actions need an explicit
`aria-label` or `aria-labelledby`. A tooltip is supplementary description, not a
replacement for the button's name.

```html
<p id="email-help">Use your work address.</p>
<um-input label="Email" type="email" aria-describedby="email-help"></um-input>
<um-button icon-only aria-label="Close dialog">×</um-button>
```

The Web controls forward `aria-label`, `aria-labelledby`, and `aria-describedby`
to the native input, button, link, table, form, or group. Author descriptions are
merged with built-in help/error descriptions and removed when the corresponding
attribute is removed. Group elements that are themselves semantic keep the
attributes on the host. Names belong on the control, not an arbitrary wrapper.

React, Remix and Solid use hyphenated naming props. Svelte also accepts
hyphenated props. Vue fields declare `ariaLabel`, `ariaLabelledby`, and
`ariaDescribedby`; templates can use their kebab-case forms. Angular exposes
`aria-label`, `aria-labelledby`, and `aria-describedby` input aliases on the
updated controls. Consult each component's exported props: adapters retain
different component availability and behavior.

The input, textarea, number-input, slider, and upload updates associate visible
labels with stable native control IDs. Fields merge explicit descriptions with
built-in feedback. Use application-specific labels for multiple controls of the
same kind. Table names go on the native table. Modal headings and body text
should use the existing dialog title/description associations.

Select forwards explicit names and descriptions to the native combobox across
all seven adapters. The author’s description remains associated when the field
switches between its instructions and an error. See the [Select guide](select/AGENTS.md)
for framework examples.

React and Solid Tabs use the first enabled tab as the initial selection when
the application omits a selection. Each tab exposes its selected state and the
matching panel. A controlled owner with an unavailable selection still has a
keyboard entry point. See the [Tabs guide](tabs/AGENTS.md).

Tooltips describe their focusable descendants, including controls added after
mount, and release those associations on disable or disposal. Existing
application descriptions remain attached.

## Component families

| Family | Components | Contract to preserve in application composition |
| --- | --- | --- |
| Actions | Button, ButtonGroup, ToggleButton, ToggleButtonGroup, CopyButton, Link, NavLink | Meaningful names, native activation, disabled/busy/pressed states |
| Fields | Input, SearchInput, Textarea, NumberInput, Slider, Checkbox, CheckboxGroup, Radio, RadioGroup, Switch, Upload, InputOTP | Labels, descriptions, invalid/required state, form behavior |
| Selection and dates | Select, Autocomplete, MultiAutocomplete, Calendar, DateInput, DatePicker | Names, focus ownership, selection, existing arrow-key and Escape behavior |
| Navigation | Accordion, Tabs, Breadcrumbs, Navbar, Pagination, Stepper | Disclosure/selected/current state and names for each navigation region |
| Collections | Table, Listbox, Menu, Dropdown and compound parts | Native table structure or collection roles, headers, names, disabled items |
| Overlays | Modal, Drawer, AlertDialog, Popover, Tooltip and compound parts | Trigger relationships, titles, descriptions, existing focus restoration and dismissal |
| Feedback | Alert, Toast, ToastRegion, Spinner, Progress, ProgressCircle, EmptyState, Stat | Meaningful status text; avoid repeated or redundant announcements |
| Content and layout | Avatar, AvatarGroup, User, Image, Badge, Chip, Card, Code, Kbd, Snippet, ScrollShadow, Divider, Spacer, Skeleton and compound parts | Useful image alternatives, decorative hiding where appropriate, visible focus for interactive content |

## Verification limits

The accessibility regression suites mount real controls in jsdom for React,
Remix, Vue, Svelte, Solid and Web Components. They cover name forwarding, label
and description associations, dynamic updates, and cleanup. Core tests cover
ID merging and tooltip bindings. The compiled Angular Select regression mounts
the published entry and checks native names and descriptions.

The shared stylesheet is source-tested for focus and forced-colors coverage.
Chromium tests exercise keyboard navigation, focused controls, forced colors,
reduced motion, and selected native overlay states. The axe suite scans the
catalog, getting-started guide, dark mobile navigation with Select, and an open
modal for machine-detectable WCAG A and AA rules. Screen-reader announcements,
full reflow and contrast review, and conformance still require testing with
assistive technology in the application’s actual composition and theme.
