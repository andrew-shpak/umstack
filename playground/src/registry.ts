export interface PropEntry {
  name: string
  type: string
  default?: string
  description: string
}

export interface ComponentEntry {
  name: string
  slug: string
  category: string
  description: string
  status: 'stable' | 'beta' | 'planned'
  props?: PropEntry[]
  example?: string
}

export const categories = [
  'Actions',
  'Forms',
  'Layout',
  'Data Display',
  'Feedback',
  'Navigation',
  'Overlay',
  'Hooks',
] as const

const dialogLifecycleProps: PropEntry[] = [
  { name: 'open / defaultOpen', type: 'boolean', description: 'Visibility state. React and Remix support defaultOpen for uncontrolled initialization. Web uses the open attribute.' },
  { name: 'onOpenChange / um-open-change', type: '(open, details) => void / CustomEvent', description: 'Close request with reason and returnValue. Controlled owners choose whether to close.' },
  { name: 'onClose / um-close', type: '(details) => void / CustomEvent', description: 'Reports completed closure in Web, Remix, React Modal and React AlertDialog. React Drawer uses onAfterClose. Vue emits the native close event.' },
  { name: 'onBeforeClose', type: '(details) => boolean | void', description: 'Return false to reject a React or Remix request. Web requests support preventDefault().' },
  { name: 'initialFocus / initial-focus', type: 'string | (() => HTMLElement) / string', description: 'An initial focus target inside the dialog.' },
  { name: 'aria-label / aria-labelledby / aria-describedby', type: 'string', description: 'Explicit names and descriptions override the automatic heading/body associations.' },
]

const collectionProps: PropEntry[] = [
  { name: 'label / aria-label', type: 'string', description: 'Accessible collection name.' },
  { name: 'selection-mode', type: "'none' | 'single' | 'multiple'", default: "'none'", description: 'Action-only, single selection, or multiple selection. Remix: selectionMode.' },
  { name: 'selected-keys', type: 'string[]', description: 'Current selection; Web attributes use JSON arrays and properties accept iterables. Remix selectedKeys is controlled.' },
  { name: 'default-selected-keys', type: 'string[]', description: 'Initial uncontrolled selection. Remix: defaultSelectedKeys.' },
  { name: 'disabled-keys', type: 'string[]', description: 'Prevent actions and selection for these item values. Remix: disabledKeys.' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disable the whole collection.' },
  { name: 'disallow-empty-selection', type: 'boolean', default: 'false', description: 'Prevent clearing the final selected value. Remix: disallowEmptySelection.' },
  { name: 'orientation', type: "'vertical' | 'horizontal'", default: "'vertical'", description: 'Layout and keyboard axis, including RTL horizontal navigation.' },
  { name: 'loop', type: 'boolean', default: 'true', description: 'Wrap keyboard navigation at the ends. Web: loop="false" disables wrapping.' },
  { name: 'item: value / text-value', type: 'string', description: 'Stable item identity and optional typeahead label. Remix: value / textValue.' },
  { name: 'section: title', type: 'string', description: 'Visible and accessible section title.' },
  { name: 'um-selection-change', type: 'CustomEvent<{ selectedKeys: string[] }>', description: 'One notification per changed user selection. Remix: onSelectionChange(keys).' },
  { name: 'um-action', type: 'CustomEvent<{ key: string }>', description: 'Activation via click, Enter, or Space. Remix: onAction(key).' },
]

const remixNavigationProps: PropEntry[] = [
  { name: 'frameTarget / frameSrc', type: 'string', description: 'Remix: target a named frame and optionally override its content URL.' },
  { name: 'resetFocus / resetScroll', type: "'after-transition' | 'manual'", description: 'Remix: choose whether intercepted navigation resets focus and scroll.' },
  { name: 'history', type: "'push' | 'replace'", description: 'Remix: browser history behavior for intercepted navigation.' },
  { name: 'documentNavigation', type: 'boolean', description: 'Remix: bypass frame interception for native document navigation.' },
]

export const registry: ComponentEntry[] = [
  {
    name: 'UMSystem Workflow',
    slug: 'umsystem-workflow',
    category: 'Forms',
    description: 'A complete course form combining bordered fields, native submission and reset, themed actions, tabs and cards.',
    status: 'stable',
    example: `import '@umstack/web'

// Native form submission includes the web components' input values.
// Use type="submit" and type="reset" for form action buttons.
const form = document.querySelector('form')!
form.addEventListener('submit', event => {
  event.preventDefault()
  const values = new FormData(form)
  console.log(values.get('courseName'), values.get('credits'))
})`,
  },
  // ── Actions ──────────────────────────────────────────────
  {
    name: 'Button',
    slug: 'button',
    category: 'Actions',
    description: 'Primary action trigger with multiple variants, colors, sizes, and wrapping labels for narrow containers.',
    status: 'stable',
    props: [
      { name: 'aria-label / aria-labelledby / aria-describedby', type: 'string', description: 'Name the native action and attach supplementary descriptions; required for icon-only actions without visible text.' },
      { name: 'variant', type: "'solid' | 'bordered' | 'light' | 'flat' | 'faded' | 'shadow' | 'ghost'", default: "'solid'", description: 'Visual style variant.' },
      { name: 'color', type: "'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger'", default: "'default'", description: 'Semantic color.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Button size.' },
      { name: 'radius', type: "'none' | 'sm' | 'md' | 'lg' | 'full'", description: 'Border radius scale.' },
      { name: 'type', type: "'button' | 'submit' | 'reset'", default: "'button'", description: 'Native button type inside forms.' },
      { name: 'icon-only', type: 'boolean', default: 'false', description: 'Square icon-only button layout. Requires an accessible name such as aria-label.' },
      { name: 'full-width', type: 'boolean', default: 'false', description: 'Fill the available container width. Long labels wrap within the button.' },
      { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the button.' },
      { name: 'loading', type: 'boolean', default: 'false', description: 'Shows spinner and disables interaction.' },
      { name: 'spinner-placement', type: "'start' | 'end'", default: "'start'", description: 'Where to place the loading spinner relative to button content.' },
      { name: 'disable-ripple / disable-animation', type: 'boolean', default: 'false', description: 'Disable pointer ripple or visual transitions.' },
      { name: 'href', type: 'string', description: 'Renders as anchor element when provided.' },
    ],
    example: `import '@umstack/web'

// <um-button variant="solid" color="primary">Click me</um-button>
// <um-button variant="bordered" color="danger" loading spinner-placement="end">Deleting</um-button>`,
  },
  {
    name: 'IconButton',
    slug: 'icon-button',
    category: 'Actions',
    description: 'Compact button that displays only an icon.',
    status: 'stable',
    props: [
      { name: 'icon-only', type: 'boolean', default: 'false', description: 'Square icon-only button layout. Requires an accessible name such as aria-label.' },
      { name: 'aria-label', type: 'string', description: 'Required accessible name for an icon-only button.' },
      { name: 'variant', type: "'solid' | 'bordered' | 'light' | 'flat' | 'faded' | 'shadow' | 'ghost'", default: "'solid'", description: 'Visual style variant.' },
      { name: 'color', type: "'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger'", default: "'default'", description: 'Semantic color.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Button size.' },
      { name: 'radius', type: "'none' | 'sm' | 'md' | 'lg' | 'full'", description: 'Border radius scale.' },
      { name: 'disabled / loading', type: 'boolean', default: 'false', description: 'Disable interaction or show a loading spinner.' },
    ],
    example: `import '@umstack/web'

// Icon buttons use <um-button icon-only> with a required accessible name
// <um-button variant="flat" color="primary" icon-only aria-label="Favorite">&#9825;</um-button>`,
  },
  {
    name: 'Toggle',
    slug: 'toggle',
    category: 'Actions',
    description: 'A boolean toggle button component.',
    status: 'stable',
    props: [
      { name: 'selected', type: 'boolean', default: 'false', description: 'Pressed state reflected to aria-pressed. Framework adapters: isSelected.' },
      { name: 'variant', type: "'default' | 'ghost'", default: "'default'", description: 'Visual style variant.' },
      { name: 'color', type: "'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger'", default: "'default'", description: 'Semantic color.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Button size.' },
      { name: 'icon-only', type: 'boolean', default: 'false', description: 'Square icon-only toggle layout. Provide aria-label when text is omitted.' },
      { name: 'disabled / disable-animation', type: 'boolean', default: 'false', description: 'Prevent activation or disable visual transitions.' },
    ],
    example: `import '@umstack/web'

// <um-toggle-button selected color="primary">Show archived</um-toggle-button>`,
  },
  {
    name: 'ButtonGroup',
    slug: 'button-group',
    category: 'Actions',
    description: 'Groups related buttons with shared styling and spacing.',
    status: 'stable',
    props: [
      { name: 'variant', type: "'solid' | 'bordered' | 'light' | 'flat' | 'faded' | 'shadow' | 'ghost'", description: 'Shared visual variant inherited by child buttons unless overridden.' },
      { name: 'color', type: "'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger'", description: 'Shared semantic color inherited by child buttons.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", description: 'Shared size inherited by child buttons.' },
      { name: 'radius', type: "'none' | 'sm' | 'md' | 'lg' | 'full'", description: 'Shared border radius inherited by child buttons.' },
      { name: 'full-width', type: 'boolean', default: 'false', description: 'Stretch the button group across the container width.' },
      { name: 'disabled', type: 'boolean', default: 'false', description: 'Disable every button in the group and set aria-disabled="true".' },
    ],
    example: `import '@umstack/web'

// <um-button-group variant="bordered" color="primary">
//   <um-button>Previous</um-button>
//   <um-button>Next</um-button>
// </um-button-group>`,
  },
  {
    name: 'CopyButton',
    slug: 'copy-button',
    category: 'Actions',
    description: 'Copies text with pending, success, and error feedback using the UMSystem button styles. Available in all seven adapters; use the framework selector below.',
    status: 'stable',
    props: [
      { name: 'text', type: 'string', description: 'Text copied on activation.' },
      { name: 'label / pending-label / copied-label / error-label', type: 'string', description: 'Visible and accessible labels for each clipboard state. Remix: label / pendingLabel / copiedLabel / errorLabel.' },
      { name: 'reset-delay', type: 'number', default: '2000', description: 'Milliseconds before success or error feedback returns to the idle label. Remix: resetDelay.' },
      { name: 'color / variant / size / radius', type: 'SemanticColor / ButtonVariant / Size / Radius', description: 'UMSystem button appearance.' },
      { name: 'disabled / disable-animation', type: 'boolean', default: 'false', description: 'Prevent activation or turn off visual transitions. Remix: disabled / disableAnimation.' },
      { name: 'icon-only', type: 'boolean', default: 'false', description: 'Show only the state icon while retaining the accessible label. Remix: iconOnly.' },
      { name: 'um-copy', type: 'CustomEvent<{ text: string }>', description: 'Clipboard success notification. Remix: onCopy(text).' },
      { name: 'um-copy-error', type: 'CustomEvent<{ text: string; error: unknown }>', description: 'Clipboard failure notification. Remix: onCopyError(error, text).' },
    ],
    example: `import '@umstack/web'

// <um-copy-button text="https://umsystem.example/courses" label="Copy link"
//   copied-label="Link copied" color="primary" variant="flat"></um-copy-button>`,
  },
  {
    name: 'FloatingAction',
    slug: 'floating-action',
    category: 'Actions',
    description: 'Fixed-position action button for primary app actions.',
    status: 'stable',
    props: [
      { name: 'label', type: 'string', description: 'Required accessible name, also displayed as visible text when extended.' },
      { name: 'extended', type: 'boolean', default: 'false', description: 'Show the label text alongside the optional icon.' },
      { name: 'placement', type: "'bottom-end' | 'bottom-start' | 'top-end' | 'top-start'", default: "'bottom-end'", description: 'Corner placement using logical inset properties for RTL support.' },
      { name: 'color', type: "'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger'", default: "'primary'", description: 'Semantic color.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Button size.' },
      { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the button.' },
      { name: 'slot="icon"', type: 'content', description: 'Decorative icon marked aria-hidden="true". Framework adapters accept icon prop or slot.' },
    ],
    example: `import '@umstack/web'

// <um-floating-action label="Add course" extended placement="bottom-end" color="primary">
//   <span slot="icon">+</span>
// </um-floating-action>`,
  },

  {
    name: 'Form', slug: 'form', category: 'Forms', status: 'stable',
    description: 'Native form submission, reset, and constraint validation. Remix also supports frame navigation.',
    props: [
      ...remixNavigationProps,
      { name: 'action / method / encType / target', type: 'native form attributes', description: 'Remix: destination, submission method, encoding and browsing context; native validation and submitter values remain intact.' },
      { name: 'validation-behavior', type: "'native' | 'aria'", default: "'native'", description: 'Use native validation or application-managed ARIA validation.' },
      { name: 'inline', type: 'boolean', default: 'false', description: 'Arrange the fields horizontally.' },
      { name: 'um-submit', type: 'CustomEvent<{ event: SubmitEvent; data: FormData }>', description: 'Cancel this event to prevent native navigation. Includes the submit button value.' },
    ],
    example: `import '@umstack/web'

// <um-form aria-label="Course search">
//   <um-input name="query" label="Course title" required></um-input>
//   <um-button type="submit" color="primary">Search</um-button>
//   <um-button type="reset">Reset</um-button>
// </um-form>`,
  },
  // ── Forms ────────────────────────────────────────────────
  {
    name: 'Input',
    slug: 'input',
    category: 'Forms',
    description: 'Single-line text input with label, validation, clearable, and error states.',
    status: 'stable',
    props: [
      { name: 'variant', type: "'flat' | 'bordered' | 'faded' | 'underlined'", default: "'flat'", description: 'Visual style variant.' },
      { name: 'label', type: 'string', description: 'Input label text.' },
      { name: 'placeholder', type: 'string', description: 'Placeholder text.' },
      { name: 'errorMessage', type: 'string', description: 'Error message to display.' },
      { name: 'clearable', type: 'boolean', default: 'true', description: 'Shows clear button when input has value.' },
      { name: 'onValueChange', type: '(value: string) => void', description: 'Input change handler.' },
    ],
    example: `import '@umstack/web'

// <um-input variant="bordered" label="Email" placeholder="you@example.com"></um-input>`,
  },
  {
    name: 'TextArea',
    slug: 'textarea',
    category: 'Forms',
    description: 'Multi-line text input with auto-resize support.',
    status: 'stable',
    props: [
      { name: 'variant', type: "'flat' | 'bordered' | 'faded' | 'underlined'", default: "'flat'", description: 'Visual style variant.' },
      { name: 'color', type: "'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger'", default: "'default'", description: 'Semantic color.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Field size.' },
      { name: 'radius', type: "'none' | 'sm' | 'md' | 'lg' | 'full'", default: "'md'", description: 'Border radius scale.' },
      { name: 'label-placement', type: "'inside' | 'outside' | 'outside-left'", default: "'outside'", description: 'Visible label position.' },
      { name: 'label / placeholder / description / error-message', type: 'string', description: 'Accessible field label, hint, and validation message. Framework adapters: errorMessage.' },
      { name: 'name / value / rows', type: 'string / string / number', description: 'Native form name, text value, and visible row count.' },
      { name: 'minlength / maxlength', type: 'number', description: 'Native minimum and maximum character length constraints.' },
      { name: 'clearable', type: 'boolean', default: 'true', description: 'Shows clear button unless clearable="false".' },
      { name: 'disabled / readonly / required', type: 'boolean', default: 'false', description: 'Native editing and validation constraints.' },
      { name: 'um-value-change / um-clear', type: 'CustomEvent<{ value: string }> / CustomEvent', description: 'Dispatched on text input and when cleared.' },
    ],
    example: `import '@umstack/web'

// <um-textarea variant="bordered" name="notes" label="Course notes"
//   description="Include module goals." rows="4" required></um-textarea>`,
  },
  {
    name: 'Select',
    slug: 'select',
    category: 'Forms',
    description: 'Native single-choice select with platform keyboard, touch, validation, and form behavior.',
    status: 'stable',
    props: [
      { name: 'label', type: 'string', description: 'Input label text.' },
      { name: 'aria-label / aria-labelledby', type: 'string', description: 'Accessible name or IDs of external labels for the native select.' },
      { name: 'aria-describedby', type: 'string', description: 'IDs of external instructions to read alongside the select helper or error.' },
    ],
    example: `<span id="delivery-label">Course delivery mode</span>
<p id="delivery-help">Used for the course schedule.</p>
<um-select name="delivery" aria-labelledby="delivery-label" aria-describedby="delivery-help"
  description="Pick one delivery mode."
  options='[{"value":"online","label":"Online"},{"value":"campus","label":"On campus"}]'></um-select>`,
  },
  {
    name: 'CheckboxGroup',
    slug: 'checkbox-group',
    category: 'Forms',
    description: 'Multiple checkbox selection with shared labels, validation, and native form support.',
    status: 'stable',
    props: [
      { name: 'label', type: 'string', description: 'Accessible group legend. Use aria-label when the visible label is omitted.' },
      { name: 'name', type: 'string', description: 'Form name shared by the selected checkboxes.' },
      { name: 'value', type: 'string[]', description: 'Current selection. Web attributes use a JSON array; the property accepts an array.' },
      { name: 'default-value / defaultValue', type: 'string[]', default: '[]', description: 'Initial uncontrolled selection restored by native form reset.' },
      { name: 'orientation', type: "'vertical' | 'horizontal'", default: "'vertical'", description: 'Layout of the options.' },
      { name: 'required', type: 'boolean', default: 'false', description: 'Require at least one selection; individually required children stay required.' },
      { name: 'disabled / readonly', type: 'boolean', default: 'false', description: 'Prevent edits. Readonly inputs remain focusable and are submitted.' },
      { name: 'description / error-message', type: 'string', description: 'Associated helper text and validation message. Framework adapters: errorMessage.' },
      { name: 'validation-behavior', type: "'native' | 'aria'", default: "'native'", description: 'Native blocks invalid submission; ARIA displays validation immediately. Inherits from the enclosing Form.' },
      { name: 'validation-state / validationState', type: "'valid' | 'warning' | 'invalid'", description: 'Explicit validation state, including current server errors.' },
      { name: 'validate', type: '(values: readonly string[]) => string | undefined', description: 'Custom validation callback; assign as a property in Web Components.' },
      { name: 'color / size / radius', type: 'SemanticColor / Size / Radius', description: 'Shared checkbox appearance; individual checkbox styles override it.' },
      { name: 'line-through / disable-animation', type: 'boolean', description: 'Shared appearance. Framework adapters: lineThrough / disableAnimation; child overrides may explicitly be false.' },
      { name: 'um-change / onValueChange / @value-change', type: '(values: string[]) => void', description: 'One notification per interaction. Controlled framework groups wait for the owner to accept changes. Web uses CustomEvent<{ value }>.' },
      { name: 'v-model:value', type: 'string[]', description: 'Vue model binding. Svelte uses value and onValueChange for controlled ownership.' },
    ],
    example: `import '@umstack/web'

// <um-checkbox-group name="cities" label="Cities" default-value='["kyiv"]' required>
//   <um-checkbox value="kyiv">Kyiv</um-checkbox>
//   <um-checkbox value="lviv">Lviv</um-checkbox>
// </um-checkbox-group>`,
  },
  {
    name: 'Checkbox',
    slug: 'checkbox',
    category: 'Forms',
    description: 'Boolean checkbox with indeterminate state support.',
    status: 'stable',
    props: [
      { name: 'checked / indeterminate', type: 'boolean', default: 'false', description: 'Checked state (also defaultChecked in Web) and mixed indeterminate state.' },
      { name: 'name / value', type: 'string', description: 'Native form name and submitted value when checked.' },
      { name: 'color', type: "'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger'", default: "'primary'", description: 'Semantic color.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Checkbox size.' },
      { name: 'radius', type: "'none' | 'sm' | 'md' | 'lg' | 'full'", description: 'Border radius scale.' },
      { name: 'line-through / disable-animation', type: 'boolean', default: 'false', description: 'Strike through the label when checked or disable animations.' },
      { name: 'disabled / readonly / required', type: 'boolean', default: 'false', description: 'Native interaction and validation constraints.' },
      { name: 'um-change', type: 'CustomEvent<{ checked: boolean }>', description: 'Dispatched when toggled outside a CheckboxGroup.' },
    ],
    example: `import '@umstack/web'

// <um-checkbox name="updates" value="weekly" color="primary" checked>
//   Send weekly course updates
// </um-checkbox>`,
  },
  {
    name: 'Radio',
    slug: 'radio',
    category: 'Forms',
    description: 'Radio button group for single-option selection.',
    status: 'stable',
    props: [
      { name: 'RadioGroup.value / defaultValue', type: 'string', description: 'Remix controlled selection or initial uncontrolled selection restored by native form reset.' },
      { name: 'RadioGroup.onValueChange', type: '(value: string) => void', description: 'Remix user selection request. Controlled owners accept changes by updating value.' },
      { name: 'RadioGroup.name / required / disabled', type: 'string / boolean', description: 'Shared native form name and selection constraints. Disabled options cannot request changes.' },
    ],
    example: `import '@umstack/web'

// <um-radio-group name="format" aria-label="Class format" value="online">
//   <um-radio value="online">Online</um-radio>
//   <um-radio value="campus">On campus</um-radio>
// </um-radio-group>`,
  },
  {
    name: 'Switch',
    slug: 'switch',
    category: 'Forms',
    description: 'Toggle switch for binary settings.',
    status: 'stable',
    props: [
      { name: 'checked / defaultChecked', type: 'boolean', description: 'Selection and initial reset default. React/Solid/Remix support controlled checked; Angular uses [(checked)], Vue uses v-model, and Svelte supports bind:checked. See the Switch contract for reset ownership.' },
      { name: 'onValueChange', type: '(checked: boolean) => void', description: 'Remix and Svelte user changes. React/Solid use native onChange; Vue emits update:modelValue; Angular model generates checkedChange.' },
      { name: 'disabled / readOnly', type: 'boolean', default: 'false', description: 'Read-only switches remain focusable and submit if checked. Disabled switches never submit. Read-only switches are exempt from required validation.' },
      { name: 'name / value', type: 'string', description: 'Native form entry name and checked value (default: on). Unchecked switches omit their entry.' },
      { name: 'aria-describedby / ariaDescribedby', type: 'string', description: 'IDs of external helper text. Use ariaDescribedby in Angular/Vue/Svelte, aria-describedby in React/Solid/Remix/Web.' },
    ],
    example: `import '@umstack/web'

// <um-switch name="notifications" value="enabled" color="primary" checked>
//   Course notifications
// </um-switch>`,
  },
  {
    name: 'Slider',
    slug: 'slider',
    category: 'Forms',
    description: 'Range input with customizable track and thumb.',
    status: 'stable',
    props: [
      { name: 'value / defaultValue', type: 'number', description: 'Remix controlled value or initial uncontrolled value restored by native form reset.' },
      { name: 'onValueChange', type: '(value: number) => void', description: 'Remix user range changes. Controlled owners accept changes by updating value.' },
      { name: 'min / max / step', type: 'number', default: '0 / 100 / 1', description: 'Native range bounds and increment.' },
      { name: 'name / label / disabled', type: 'string / JSX / boolean', description: 'Native form name, accessible label, and interaction state.' },
    ],
    example: `import '@umstack/web'

// <um-slider label="Study hours per week" name="hours" min="1" max="20" step="1" value="8"></um-slider>`,
  },
  {
    name: 'NumberInput',
    slug: 'number-input',
    category: 'Forms',
    description: 'Numeric input with stepper buttons, min/max, and step control.',
    status: 'stable',
    props: [
      { name: 'value / defaultValue', type: 'string', description: 'Remix controlled value or initial native value restored by form reset. Strings retain empty and partial edits.' },
      { name: 'onValueChange', type: '(value: string) => void', description: 'Remix typed and stepper changes. Controlled owners accept changes by updating value.' },
      { name: 'min / max / step', type: 'number', description: 'Numeric bounds and decimal step size.' },
      { name: 'disabled / readOnly', type: 'boolean', default: 'false', description: 'Prevent editing and stepper activation.' },
    ],
    example: `import '@umstack/web'

// <um-number-input variant="bordered" label="Credits" name="credits" min="1" max="30" step="1" value="5"></um-number-input>`,
  },
  {
    name: 'ToggleButton',
    slug: 'toggle-button',
    category: 'Forms',
    description: 'Toggle button with selected/unselected state and group support.',
    status: 'stable',
    props: [
      { name: 'selected', type: 'boolean', default: 'false', description: 'Pressed state reflected to aria-pressed. Framework adapters: isSelected.' },
      { name: 'variant', type: "'default' | 'ghost'", default: "'default'", description: 'Visual style variant.' },
      { name: 'color', type: "'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger'", default: "'default'", description: 'Semantic color.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Button size.' },
      { name: 'icon-only', type: 'boolean', default: 'false', description: 'Square icon-only toggle layout. Provide aria-label when text is omitted.' },
      { name: 'disabled / disable-animation', type: 'boolean', default: 'false', description: 'Prevent activation or disable visual transitions.' },
      { name: 'ToggleButtonGroup: orientation / disabled', type: "'horizontal' | 'vertical' / boolean", default: "'horizontal' / false", description: 'Group layout axis and shared disabled state.' },
    ],
    example: `import '@umstack/web'

// <um-toggle-button-group aria-label="Text style">
//   <um-toggle-button selected>Bold</um-toggle-button>
//   <um-toggle-button>Italic</um-toggle-button>
// </um-toggle-button-group>`,
  },
  {
    name: 'InputOTP',
    slug: 'input-otp',
    category: 'Forms',
    description: 'One-time password input with individual digit cells.',
    status: 'stable',
    props: [
      { name: 'value / defaultValue', type: 'string', description: 'Remix controlled digits or the initial uncontrolled digits.' },
      { name: 'onValueChange', type: '(value: string) => void', description: 'Remix digit changes from typing, paste, or deletion. Controlled owners accept changes by updating value.' },
      { name: 'length', type: 'number', default: '6', description: 'Number of digit cells.' },
      { name: 'disabled / readOnly', type: 'boolean', default: 'false', description: 'Prevent typing, pasting, and deleting digits.' },
    ],
    example: `import '@umstack/web'

// <um-input-otp length="6" aria-label="Verification code"></um-input-otp>`,
  },
  {
    name: 'Autocomplete', slug: 'autocomplete', category: 'Forms', status: 'stable',
    description: 'Searchable single selection with sections, async results, and virtualized suggestions.',
    props: [
      { name: 'items', type: 'AutocompleteItem[] / JSON', description: 'Keyed options with label, description, section, disabled, and optional textValue.' },
      { name: 'value / default-value / name', type: 'string', description: 'Selected option key and native form name; display labels are not submitted.' },
      { name: 'input-value / filter / loading', type: 'string / function | false / boolean', description: 'Search query, filtering, and asynchronous result state. Use properties for a custom filter.' },
      { name: 'virtualized / item-height / max-listbox-height', type: 'boolean / number', description: 'Render a bounded window for large lists. Virtualization defaults on above 50 items.' },
      { name: 'um-selection-change', type: 'CustomEvent<{ value, label }>', description: 'Selection changes, including clearing. Remix: onSelectionChange(value, label).' },
      { name: 'um-input-change / um-open-change', type: 'CustomEvent', description: 'Query and popup changes. Remix also supports controlled inputValue and open.' },
    ],
    example: `import '@umstack/web'

// <um-autocomplete label="Home city" name="city"
//   items='[{"value":"kyiv","label":"Kyiv"},{"value":"lviv","label":"Lviv"}]'></um-autocomplete>`,
  },
  {
    name: 'MultiAutocomplete', slug: 'multi-autocomplete', category: 'Forms', status: 'stable',
    description: 'Search and select multiple values with removable tags and native form validation.',
    props: [
      { name: 'value / default-value', type: 'string[] / JSON', description: 'Selected keys. Web also exposes selectedKeys; Remix value is controlled.' },
      { name: 'items / disabled-keys', type: 'AutocompleteItem[] / string[]', description: 'Options and locked keys, including selected tags retained across async results.' },
      { name: 'required / name / clearable', type: 'boolean / string / boolean', description: 'Require a selection, submit repeated values, and enable clearing.' },
      { name: 'um-selection-change', type: 'CustomEvent<{ selectedKeys: string[] }>', description: 'Multiple selection changes. Remix: onSelectionChange(keys).' },
    ],
    example: `import '@umstack/web'

// <um-multi-autocomplete label="Destinations" name="destinations"
//   items='[{"value":"kyiv","label":"Kyiv"},{"value":"lviv","label":"Lviv"}]'></um-multi-autocomplete>`,
  },
  {
    name: 'Calendar', slug: 'calendar', category: 'Forms', status: 'stable',
    description: 'Locale-aware date grid with keyboard navigation, multiple months, and unavailable dates.',
    props: [
      { name: 'value / default-value', type: 'string', description: 'Selected ISO date. Remix value is controlled; defaultValue initializes local selection.' },
      { name: 'locale / calendar', type: 'string', description: 'Locale and calendar system for display; values remain ISO dates.' },
      { name: 'min / max / unavailable-dates', type: 'string / JSON string[]', description: 'Selection bounds and unavailable dates. Assign isDateUnavailable for a custom predicate.' },
      { name: 'visible-months / fixed-weeks', type: 'number / boolean', description: 'Number of visible months and optional six-row grids.' },
      { name: 'show-month-and-year-pickers', type: 'boolean', description: 'Show direct month and year navigation controls.' },
      { name: 'um-value-change', type: 'CustomEvent<{ value: string }>', description: 'Selected date. Remix: onValueChange.' },
    ],
    example: `import '@umstack/web'

// <um-calendar label="Travel dates" default-value="2026-09-15" locale="en-US"
//   show-month-and-year-pickers></um-calendar>`,
  },
  {
    name: 'DateInput', slug: 'date-input', category: 'Forms', status: 'stable',
    description: 'Segmented date and time entry with native form validation and localized fields.',
    props: [
      { name: 'value / default-value', type: 'string', description: 'ISO date, local date-time, or zoned date-time. Remix: value / defaultValue.' },
      { name: 'granularity', type: "'day' | 'hour' | 'minute' | 'second'", description: 'Smallest editable time unit; inferred from the initial value when omitted.' },
      { name: 'locale / calendar / time-zone', type: 'string', description: 'Display locale, calendar system, and optional IANA time zone.' },
      { name: 'name / required / disabled / readonly', type: 'string / boolean', description: 'Native form participation and editing rules.' },
      { name: 'min / max / unavailable-dates', type: 'string / JSON string[]', description: 'Validation constraints; date-only bounds include the whole day.' },
      { name: 'um-value-change', type: 'CustomEvent<{ value: string }>', description: 'Completed date edits and explicit clearing. Remix: onValueChange.' },
    ],
    example: `import '@umstack/web'

// <um-date-input label="Start date" name="startDate" locale="uk-UA" required></um-date-input>`,
  },
  {
    name: 'DatePicker',
    slug: 'date-picker',
    category: 'Forms',
    description: 'Editable date and time input with a keyboard-accessible calendar popup.',
    props: [
      { name: 'value / default-value / name', type: 'string', description: 'DateInput value and native form contracts also apply to DatePicker.' },
      { name: 'visible-months / show-month-and-year-pickers', type: 'number / boolean', description: 'Calendar display and navigation controls.' },
      { name: 'min / max / unavailable-dates', type: 'string / JSON string[]', description: 'Inclusive selection and validation constraints.' },
      { name: 'granularity / hour-cycle / time-zone', type: 'string / number', description: 'Time entry; calendar selection preserves time and zone.' },
      { name: 'um-value-change', type: 'CustomEvent<{ value: string }>', description: 'One completed edit or selection event. Remix: onValueChange.' },
    ],
    example: `import '@umstack/web'

// <um-date-picker label="Booking date" name="booking" min="2026-09-10" max="2026-10-20" required></um-date-picker>`,
    status: 'stable',
  },
  {
    name: 'FileUpload',
    slug: 'file-upload',
    category: 'Forms',
    description: 'Drag-and-drop file upload with progress indicators.',
    status: 'stable',
    props: [
      { name: 'name / label / description / error-message', type: 'string', description: 'Native form name, visible label, helper text, and validation error. Framework adapters: errorMessage.' },
      { name: 'placeholder / hint', type: 'string', description: 'Dropzone prompt text and secondary format hint.' },
      { name: 'accept', type: 'string', description: 'Comma-separated MIME types or extensions accepted by the file input.' },
      { name: 'multiple', type: 'boolean', default: 'false', description: 'Allow selecting and dropping multiple files.' },
      { name: 'max-size / max-files', type: 'number', description: 'Maximum file size in bytes and maximum total file count.' },
      { name: 'disabled / required', type: 'boolean', default: 'false', description: 'Disable file selection or require at least one file.' },
      { name: 'files-change / files-rejected', type: 'CustomEvent<{ files: File[] }> / CustomEvent<{ rejected: RejectedFile[] }>', description: 'Emitted when accepted files change or files fail validation.' },
    ],
    example: `import '@umstack/web'

// <um-upload label="Course outline" name="outline" accept="application/pdf"
//   max-size="5242880" description="Select a PDF up to 5 MB." required></um-upload>`,
  },
  {
    name: 'SearchInput',
    slug: 'search-input',
    category: 'Forms',
    description: 'UMSystem search field with immediate edits, debounced search, and a clear button. Available in all seven adapters; use the framework selector below.',
    status: 'stable',
    props: [
      { name: 'value / default-value', type: 'string', description: 'Current query or the initial query restored by form reset. Remix: value / defaultValue.' },
      { name: 'debounce-ms', type: 'number', default: '300', description: 'Delay before emitting a search. Zero searches immediately. Remix: debounceMs.' },
      { name: 'label / placeholder / description / error-message', type: 'string', description: 'Accessible field label, hint, and validation message. Remix: errorMessage.' },
      { name: 'name / required / disabled / readonly', type: 'string / boolean', description: 'Native form participation and editing constraints. Remix: readOnly.' },
      { name: 'color / variant / size / radius', type: 'SemanticColor / InputVariant / Size / Radius', description: 'Shared UMSystem input appearance.' },
      { name: 'label-placement', type: 'LabelPlacement', default: "'outside'", description: 'Visible label position. Remix: labelPlacement.' },
      { name: 'clearable / clear-label', type: 'boolean / string', default: 'true', description: 'Set clearable="false" to hide clearing. Override the clear button accessible name. Remix: clearable / clearLabel.' },
      { name: 'disable-animation', type: 'boolean', default: 'false', description: 'Disable focus and clear button transitions. Remix: disableAnimation.' },
      { name: 'um-value-change', type: 'CustomEvent<{ value: string }>', description: 'Immediate user query changes. Remix: onValueChange(value).' },
      { name: 'um-search', type: 'CustomEvent<{ value: string }>', description: 'Debounced search requests; Enter searches immediately. Remix: onSearch(value).' },
      { name: 'um-clear', type: 'CustomEvent', description: 'Explicit clear action. Remix: onClear().' },
    ],
    example: `import '@umstack/web'

// <um-search-input label="Search courses" placeholder="Course name"
//   variant="bordered" debounce-ms="300"></um-search-input>
// Listen for um-search to filter your results.`,
  },

  // ── Layout ───────────────────────────────────────────────
  {
    name: 'Stack',
    slug: 'stack',
    category: 'Layout',
    description: 'Vertical or horizontal flex layout with gap control.',
    status: 'stable',
    props: [
      { name: 'direction', type: "'vertical' | 'horizontal'", default: "'vertical'", description: 'Stack direction.' },
      { name: 'gap', type: 'number | string', default: "'1rem'", description: 'Gap between children as pixels or any CSS length.' },
      { name: 'align', type: "'start' | 'center' | 'end' | 'stretch' | 'baseline'", description: 'Cross-axis alignment.' },
      { name: 'justify', type: "'start' | 'center' | 'end' | 'between' | 'around' | 'evenly'", description: 'Main-axis distribution.' },
      { name: 'wrap', type: 'boolean', default: 'false', description: 'Allow items to wrap onto multiple lines.' },
    ],
    example: `import '@umstack/web'

// <um-stack direction="horizontal" gap="12" align="center" justify="between" wrap>
//   <span>Linear Algebra</span>
//   <um-button size="sm" color="primary">Enroll</um-button>
// </um-stack>`,
  },
  {
    name: 'Grid',
    slug: 'grid',
    category: 'Layout',
    description: 'CSS grid layout with responsive column control.',
    status: 'stable',
    props: [
      { name: 'columns', type: 'number', default: '1', description: 'Fixed column count. Ignored when min-item-width is set.' },
      { name: 'min-item-width', type: 'number | string', description: 'Fit as many columns as space allows, each at least this wide. Framework adapters: minItemWidth.' },
      { name: 'gap', type: 'number | string', default: "'1rem'", description: 'Gap between grid cells as pixels or any CSS length.' },
    ],
    example: `import '@umstack/web'

// <um-grid min-item-width="220" gap="1rem">
//   <um-card><um-card-body>Module 1</um-card-body></um-card>
//   <um-card><um-card-body>Module 2</um-card-body></um-card>
// </um-grid>`,
  },
  {
    name: 'Container',
    slug: 'container',
    category: 'Layout',
    description: 'Centered content container with max-width constraints.',
    status: 'stable',
    props: [
      { name: 'size', type: "'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full'", default: "'lg'", description: 'Maximum inline width of the centered container.' },
      { name: 'flush', type: 'boolean', default: 'false', description: 'Remove inline padding.' },
    ],
    example: `import '@umstack/web'

// <um-container size="md">
//   <p>Course syllabus overview.</p>
// </um-container>`,
  },
  {
    name: 'Divider',
    slug: 'divider',
    category: 'Layout',
    description: 'Horizontal or vertical divider line.',
    status: 'stable',
    props: [
      { name: 'orientation', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: 'Separator orientation reflected to aria-orientation.' },
      { name: 'color', type: "'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger'", description: 'Optional semantic divider color.' },
    ],
    example: `import '@umstack/web'

// <um-divider></um-divider>
// <um-divider orientation="vertical"></um-divider>`,
  },
  {
    name: 'Spacer',
    slug: 'spacer',
    category: 'Layout',
    description: 'Flexible space filler for flex layouts.',
    status: 'stable',
    props: [
      { name: 'x', type: 'number | string', description: 'Horizontal spacing in pixels or any CSS length.' },
      { name: 'y', type: 'number | string', description: 'Vertical spacing in pixels or any CSS length.' },
      { name: 'inline', type: 'boolean', default: 'false', description: 'Render as an inline-block spacer.' },
    ],
    example: `import '@umstack/web'

// <p>Account settings</p>
// <um-spacer y="1rem"></um-spacer>
// <p>Notification preferences</p>`,
  },
  {
    name: 'AspectRatio',
    slug: 'aspect-ratio',
    category: 'Layout',
    description: 'Constrains children to a specific aspect ratio.',
    status: 'stable',
    props: [
      { name: 'ratio', type: 'number | string', default: "'16 / 9'", description: 'Numeric ratio or CSS aspect-ratio expression such as "4 / 3".' },
    ],
    example: `import '@umstack/web'

// <um-aspect-ratio ratio="4 / 3">
//   <img src="/avatar-demo.svg" alt="Course cover" />
// </um-aspect-ratio>`,
  },
  {
    name: 'ScrollArea',
    slug: 'scroll-area',
    category: 'Layout',
    description: 'Custom-styled scrollable container with shadow hints.',
    status: 'stable',
    props: [
      { name: 'orientation', type: "'vertical' | 'horizontal'", default: "'vertical'", description: 'Scroll axis monitored for overflow shadows.' },
      { name: 'size', type: "'sm' | 'md' | 'lg' | number | string", description: 'Shadow edge size token or CSS length.' },
      { name: 'hide-scrollbar', type: 'boolean', default: 'false', description: 'Visually hide the scrollbar while keeping scroll interaction.' },
      { name: 'label / aria-label', type: 'string', description: 'When set, exposes the scrollable region with role="region" and an accessible name.' },
    ],
    example: `import '@umstack/web'

// <um-scroll-shadow label="Course list" style="height: 8rem">
//   <ul><li>Linear Algebra</li><li>Physics</li><li>Academic Writing</li></ul>
// </um-scroll-shadow>`,
  },

  // ── Data Display ─────────────────────────────────────────
  {
    name: 'Card',
    slug: 'card',
    category: 'Data Display',
    description: 'Versatile content container with header, body, and footer sections.',
    status: 'stable',
    props: [
      { name: 'radius', type: "'none' | 'sm' | 'md' | 'lg'", default: "'lg'", description: 'Card corner radius.' },
      { name: 'shadow', type: "'none' | 'sm' | 'md' | 'lg'", default: "'md'", description: 'Card elevation shadow.' },
      { name: 'full-width', type: 'boolean', default: 'false', description: 'Fill the available container width.' },
      { name: 'hoverable / pressable', type: 'boolean', default: 'false', description: 'Enable hover elevation or press feedback.' },
      { name: 'blurred / footer-blurred', type: 'boolean', default: 'false', description: 'Apply backdrop blur to the card surface or footer.' },
      { name: 'disabled / disable-animation', type: 'boolean', default: 'false', description: 'Disable card interaction styles or motion.' },
    ],
    example: `import '@umstack/web'

// <um-card shadow="sm" radius="lg">
//   <um-card-header>Linear Algebra</um-card-header>
//   <um-card-body>12 learning modules.</um-card-body>
//   <um-card-footer><um-button size="sm" color="primary">Open</um-button></um-card-footer>
// </um-card>`,
  },
  {
    name: 'Avatar',
    slug: 'avatar',
    category: 'Data Display',
    description: 'User avatar with image recovery, Unicode initials, and custom fallback content.',
    status: 'stable',
    props: [
      { name: 'src / alt / name', type: 'string', description: 'Image source, accessible name, and fallback initials. Empty alt makes the avatar decorative.' },
      { name: 'fallback / slot="fallback"', type: 'string / content', description: 'Custom content shown before loading and on image failure. Remix: fallback.' },
      { name: 'slot="icon"', type: 'content', description: 'Icon used when no name or fallback is provided. Remix: icon.' },
      { name: 'focusable / disabled / decorative', type: 'boolean', description: 'Optional keyboard focus, disabled state, and decorative presentation.' },
      { name: 'um-load / um-error', type: 'CustomEvent', description: 'Image request result. Remix: onLoad / onError.' },
      { name: 'AvatarGroup: max / total / grid', type: 'number / number / boolean', description: 'Visible member limit, explicit additional member count, and grid layout. Omit max to show all members.' },
    ],
    example: `import '@umstack/web'

// <um-avatar src="/avatar-demo.svg" name="Olena Kovalenko" alt="Olena Kovalenko"></um-avatar>`,
  },
  {
    name: 'User',
    slug: 'user',
    category: 'Data Display',
    description: 'User identity with a shared avatar and rich name or description content.',
    status: 'stable',
    props: [
      { name: 'name / description', type: 'string', description: 'Visible identity and supporting text. Remix also accepts JSX content.' },
      { name: 'avatar-src / avatar-name / avatar-alt', type: 'string', description: 'Avatar source, initials name, and optional distinct accessible description. Remix: avatarSrc, avatarName, avatarAlt.' },
      { name: 'avatar-color / avatar-size / avatar-radius', type: 'string', description: 'Avatar styling. Remix: setup options or avatarProps.' },
      { name: 'slot="name" / slot="description" / slot="avatar"', type: 'content', description: 'Rich content that takes precedence over corresponding attributes. Remix: name, description, avatar.' },
      { name: 'focusable / disabled', type: 'boolean', description: 'Optional container tab stop and disabled state.' },
      { name: 'um-avatar-load / um-avatar-error', type: 'CustomEvent', description: 'Built-in avatar image result. Remix: avatarProps.onLoad / onError.' },
    ],
    example: `import '@umstack/web'

// <um-user name="Olena Kovalenko" description="Course coordinator" avatar-src="/avatar-demo.svg"></um-user>`,
  },
  {
    name: 'Badge',
    slug: 'badge',
    category: 'Data Display',
    description: 'Small status indicator for counts or labels.',
    status: 'stable',
    props: [
      { name: 'content', type: 'string', description: 'Short text or count rendered inside the badge.' },
      { name: 'variant', type: "'solid' | 'flat' | 'faded' | 'shadow'", default: "'solid'", description: 'Visual style variant.' },
      { name: 'color', type: "'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger'", default: "'default'", description: 'Semantic color.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Badge size.' },
      { name: 'placement', type: "'top-right' | 'top-left' | 'bottom-right' | 'bottom-left'", default: "'top-right'", description: 'Corner placement over the wrapped child.' },
      { name: 'shape', type: "'rectangle' | 'circle'", default: "'rectangle'", description: 'Offsets placement for rectangular or circular targets.' },
      { name: 'dot / invisible / disable-animation', type: 'boolean', default: 'false', description: 'Show a dot indicator, hide the badge, or disable transitions.' },
      { name: 'show-outline', type: "'true' | 'false'", description: 'Control the contrasting outline ring around the badge.' },
    ],
    example: `import '@umstack/web'

// <um-badge content="3" color="danger">
//   <um-avatar name="Olena Kovalenko"></um-avatar>
// </um-badge>`,
  },
  {
    name: 'Chip',
    slug: 'chip',
    category: 'Data Display',
    description: 'Compact element for tags, labels, and status indicators.',
    status: 'stable',
    props: [
      { name: 'variant', type: "'solid' | 'bordered' | 'light' | 'flat' | 'faded' | 'shadow' | 'dot'", default: "'solid'", description: 'Visual style variant.' },
      { name: 'color', type: "'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger'", default: "'default'", description: 'Semantic color.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Chip size.' },
      { name: 'radius', type: "'none' | 'sm' | 'md' | 'lg' | 'full'", default: "'full'", description: 'Border radius scale.' },
      { name: 'closeable', type: 'boolean', default: 'false', description: 'Render a dismiss button that emits um-close.' },
      { name: 'disabled', type: 'boolean', default: 'false', description: 'Disable styling and the close button.' },
      { name: 'um-close', type: 'CustomEvent', description: 'Dispatched when the close button is clicked.' },
    ],
    example: `import '@umstack/web'

// <um-chip variant="flat" color="primary" closeable>Evening class</um-chip>`,
  },
  {
    name: 'Code',
    slug: 'code',
    category: 'Data Display',
    description: 'Inline code display with semantic color coding.',
    status: 'stable',
    props: [
      { name: 'color', type: "'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger'", default: "'default'", description: 'Semantic color.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Text size.' },
      { name: 'radius', type: "'none' | 'sm' | 'md' | 'lg' | 'full'", description: 'Border radius scale.' },
    ],
    example: `import '@umstack/web'

// <p>Run <um-code color="primary">pnpm test</um-code> to verify your changes.</p>`,
  },
  {
    name: 'Kbd',
    slug: 'kbd',
    category: 'Data Display',
    description: 'Keyboard key display for shortcuts and key combinations.',
    status: 'stable',
    props: [
      { name: 'keys', type: 'string (comma-separated KbdKey)', description: 'Modifier or special key names such as "command,shift" rendered with accessible <abbr> titles.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Keycap size.' },
    ],
    example: `import '@umstack/web'

// <um-kbd keys="command,shift">K</um-kbd>`,
  },
  {
    name: 'Snippet',
    slug: 'snippet',
    category: 'Data Display',
    description: 'Code snippet with copy-to-clipboard functionality.',
    status: 'stable',
    props: [
      { name: 'variant', type: "'flat' | 'solid' | 'bordered' | 'shadow'", default: "'flat'", description: 'Visual style variant.' },
      { name: 'color', type: "'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger'", default: "'default'", description: 'Semantic color.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Snippet size.' },
      { name: 'radius', type: "'none' | 'sm' | 'md' | 'lg' | 'full'", description: 'Border radius scale.' },
      { name: 'symbol', type: 'string', default: "'$'", description: 'Leading prompt symbol; pass empty string to hide it.' },
      { name: 'hide-copy-button', type: 'boolean', default: 'false', description: 'Hide the built-in copy button.' },
    ],
    example: `import '@umstack/web'

// <um-snippet variant="bordered" color="primary">pnpm add @umstack/web</um-snippet>`,
  },
  {
    name: 'Image',
    slug: 'image',
    category: 'Data Display',
    description: 'Image display with loading states and fallback support.',
    status: 'stable',
    props: [
      { name: 'src / alt', type: 'string', description: 'Image URL and alternative text.' },
      { name: 'fallback', type: 'string', description: 'Fallback text shown if the image fails to load.' },
      { name: 'width / height', type: 'number', description: 'Intrinsic image dimensions to reserve layout space.' },
      { name: 'radius', type: "'none' | 'sm' | 'md' | 'lg' | 'full'", default: "'lg'", description: 'Corner radius applied to the frame and image.' },
      { name: 'shadow', type: "'none' | 'sm' | 'md' | 'lg'", description: 'Frame elevation shadow.' },
      { name: 'loading', type: "'eager' | 'lazy'", description: 'Native image loading strategy.' },
    ],
    example: `import '@umstack/web'

// <um-image src="/avatar-demo.svg" alt="Course instructor" width="120" height="120" radius="lg"></um-image>`,
  },
  {
    name: 'Tag',
    slug: 'tag',
    category: 'Data Display',
    description: 'Removable label for categorization and filtering (composed with Chip).',
    status: 'stable',
    props: [
      { name: 'variant', type: "'solid' | 'bordered' | 'light' | 'flat' | 'faded' | 'shadow' | 'dot'", default: "'flat'", description: 'Chip style variant used for tag presentation.' },
      { name: 'color', type: "'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger'", default: "'default'", description: 'Semantic color.' },
      { name: 'size / radius', type: "'sm' | 'md' | 'lg' / Radius", default: "'sm' / 'sm'", description: 'Compact tag sizing and corner radius.' },
      { name: 'closeable', type: 'boolean', default: 'false', description: 'Enable removal by listening to um-close on the underlying Chip.' },
      { name: 'um-close', type: 'CustomEvent', description: 'Fired by <um-chip closeable> when the user removes a tag.' },
    ],
    example: `import '@umstack/web'

// Tag is composed from <um-chip> with closeable removal
// <um-chip variant="flat" color="primary" radius="sm" closeable>TypeScript</um-chip>`,
  },
  {
    name: 'Counter',
    slug: 'counter',
    category: 'Data Display',
    description: 'An increment/decrement counter composition built with NumberInput.',
    status: 'stable',
    props: [
      { name: 'value', type: 'string', default: "'0'", description: 'Starting count value on <um-number-input>.' },
      { name: 'min / max / step', type: 'number', description: 'Numeric bounds and increment step.' },
      { name: 'label', type: 'string', description: 'Accessible name for the counter field.' },
      { name: 'disabled / readonly', type: 'boolean', default: 'false', description: 'Prevent editing and stepper activation.' },
    ],
    example: `import '@umstack/web'

// Counter is composed from <um-number-input>
// <um-number-input variant="bordered" label="Seats" min="0" max="50" step="1" value="1"></um-number-input>`,
  },
  {
    name: 'List',
    slug: 'list',
    category: 'Data Display',
    description: 'Structured list with dividers, selection, and sections.',
    status: 'stable',
    props: collectionProps,
    example: `import '@umstack/web'

// <um-listbox label="Fruit" selection-mode="multiple">
//   <um-listbox-item value="apple">Apple</um-listbox-item>
//   <um-listbox-item value="banana">Banana</um-listbox-item>
// </um-listbox>`,
  },
  {
    name: 'Table',
    slug: 'table',
    category: 'Data Display',
    description: 'Data table with sorting, selection, and pagination.',
    status: 'stable',
    props: [
      { name: 'aria-label / aria-labelledby', type: 'string', description: 'Accessible name forwarded to the native <table> element.' },
      { name: 'striped / compact / sticky-header', type: 'boolean', default: 'false', description: 'Alternating row striping, dense padding, or sticky column headers.' },
      { name: 'layout', type: "'auto' | 'fixed'", description: 'CSS table-layout mode.' },
      { name: 'TableColumn: sortable / sort-direction / pinned / width', type: "boolean / 'asc' | 'desc' / string / string", description: 'Column sorting state (maps to aria-sort), pinning, and explicit column width.' },
      { name: 'TableBody: empty-content / col-span', type: 'string / number', description: 'Fallback message row rendered when the table body has no rows.' },
      { name: 'TableRow: selected / disabled', type: 'boolean', default: 'false', description: 'Visual selected or disabled row state.' },
      { name: 'TableCell: pinned / col-span', type: 'string / number', description: 'Cell pinning and native colspan.' },
    ],
    example: `import '@umstack/web'

// <um-table aria-label="Course enrollment" striped>
//   <um-table-header>
//     <um-table-row>
//       <um-table-column sortable sort-direction="asc">Course</um-table-column>
//       <um-table-column>Students</um-table-column>
//     </um-table-row>
//   </um-table-header>
//   <um-table-body>
//     <um-table-row>
//       <um-table-cell>Algorithms</um-table-cell>
//       <um-table-cell>24</um-table-cell>
//     </um-table-row>
//   </um-table-body>
//   <um-table-footer>1 course</um-table-footer>
// </um-table>`,
  },
  {
    name: 'Stat',
    slug: 'stat',
    category: 'Data Display',
    description: 'UMSystem metric tile with semantic tones, rich content, and optional trend text. Available in all seven adapters; use the framework selector below.',
    status: 'stable',
    props: [
      { name: 'label / value / description / trend', type: 'string', description: 'Metric content; named slots take precedence over text attributes.' },
      { name: 'tone', type: "SemanticColor | 'blue' | 'green' | 'purple'", default: "'default'", description: 'Icon well and accent colors from UMSystem StatTile.' },
      { name: 'variant', type: "'card' | 'metric' | 'panel'", default: "'card'", description: 'Card, compact metric, or panel layout.' },
      { name: 'direction', type: "'up' | 'down' | 'neutral'", description: 'Optional trend direction indicator.' },
      { name: 'accent-value / disable-animation', type: 'boolean', default: 'false', description: 'Apply the tone to the value or disable entry and hover animations. Remix: accentValue / disableAnimation.' },
      { name: 'slot="icon" / "label" / "value" / "description" / "trend"', type: 'content', description: 'Custom decorative icon and rich metric content. Remix accepts corresponding JSX props.' },
    ],
    example: `import '@umstack/web'

// <um-stat label="Registered students" value="128" tone="success" variant="panel"
//   description="Current semester" trend="8 this week" direction="up" accent-value></um-stat>`,
  },
  {
    name: 'Timeline',
    slug: 'timeline',
    category: 'Data Display',
    description: 'Vertical timeline of sequential events.',
    status: 'stable',
    props: [
      { name: 'label / aria-label / aria-labelledby', type: 'string', default: "'Timeline'", description: 'Accessible name for the ordered list.' },
      { name: 'TimelineItem: title', type: 'string', description: 'Visible event heading.' },
      { name: 'TimelineItem: time / date-time', type: 'string', description: 'Visible timestamp text and optional machine-readable datetime attribute. Framework adapters: dateTime.' },
      { name: 'TimelineItem: color', type: "'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger'", description: 'Semantic marker color.' },
      { name: 'TimelineItem: current', type: 'boolean', default: 'false', description: 'Mark the active step with aria-current="step".' },
    ],
    example: `import '@umstack/web'

// <um-timeline label="Course history">
//   <um-timeline-item title="Created" time="1 September" date-time="2026-09-01">Draft saved.</um-timeline-item>
//   <um-timeline-item title="In review" color="primary" current>Waiting for faculty approval.</um-timeline-item>
// </um-timeline>`,
  },
  {
    name: 'KeyValue',
    slug: 'key-value',
    category: 'Data Display',
    description: 'Key-value pair display for metadata and details.',
    status: 'stable',
    props: [
      { name: 'orientation', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: 'Place labels beside values or stack them above.' },
      { name: 'divided', type: 'boolean', default: 'false', description: 'Add dividers between description list rows.' },
      { name: 'KeyValueItem: label', type: 'string', description: 'Term label rendered inside <dt> and paired with child content in <dd>.' },
    ],
    example: `import '@umstack/web'

// <um-key-value divided>
//   <um-key-value-item label="Credits">5 ECTS</um-key-value-item>
//   <um-key-value-item label="Format">Hybrid</um-key-value-item>
// </um-key-value>`,
  },

  // ── Feedback ─────────────────────────────────────────────
  {
    name: 'Alert',
    slug: 'alert',
    category: 'Feedback',
    description: 'Contextual message for success, warning, error, or info.',
    status: 'stable',
    props: [
      { name: 'variant', type: "'solid' | 'bordered' | 'flat' | 'faded'", default: "'solid'", description: 'Visual style variant.' },
      { name: 'color', type: "'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger'", default: "'default'", description: 'Semantic color.' },
      { name: 'radius', type: "'none' | 'sm' | 'md' | 'lg' | 'full'", default: "'lg'", description: 'Border radius scale.' },
      { name: 'title', type: 'string', description: 'Alert heading.' },
      { name: 'dismissible', type: 'boolean', default: 'false', description: 'Shows close button.' },
      { name: 'um-dismiss', type: 'CustomEvent', description: 'Dispatched after dismissal completes.' },
    ],
    example: `import '@umstack/web'

// <um-alert variant="flat" color="warning" title="Unsaved draft" dismissible>
//   Save your changes before leaving this page.
// </um-alert>`,
  },
  {
    name: 'Toast',
    slug: 'toast',
    category: 'Feedback',
    description: 'Temporary notification popup with auto-dismiss.',
    status: 'stable',
    props: [
      { name: 'ToastRegion: placement', type: "'top-right' | 'top-left' | 'top-center' | 'bottom-right' | 'bottom-left' | 'bottom-center'", default: "'bottom-right'", description: 'Viewport corner or edge where toasts stack.' },
      { name: 'ToastRegion: label', type: 'string', default: "'Notifications'", description: 'Accessible name for the toast region.' },
      { name: 'title / description', type: 'string', description: 'Toast heading and supporting message.' },
      { name: 'color / variant', type: "SemanticColor / 'solid' | 'bordered' | 'flat' | 'faded'", default: "'default' / 'flat'", description: 'Semantic color and surface style.' },
      { name: 'closeable', type: 'boolean', default: 'false', description: 'Show a dismiss button on the toast.' },
      { name: 'duration', type: 'number', default: '5000', description: 'Auto-dismiss delay in milliseconds; 0 keeps the toast open.' },
      { name: 'um-dismiss', type: "CustomEvent<{ reason: 'close' | 'timeout' }>", description: 'Cancelable dismissal notification.' },
    ],
    example: `import '@umstack/web'

// <um-toast-region placement="bottom-right" label="Course notifications">
//   <um-toast title="Course saved" description="Draft updated." color="success" closeable duration="5000"></um-toast>
// </um-toast-region>`,
  },
  {
    name: 'Progress',
    slug: 'progress',
    category: 'Feedback',
    description: 'Determinate or indeterminate progress indicator.',
    status: 'stable',
    props: [
      { name: 'value / min / max', type: 'number', default: '0 / 0 / 100', description: 'Current progress value and numeric range.' },
      { name: 'label / value-label / show-value-label', type: 'string / string / boolean', description: 'Visible and accessible task label, custom value text, and percentage display.' },
      { name: 'color', type: "'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger'", default: "'primary'", description: 'Semantic color.' },
      { name: 'size / radius', type: "'sm' | 'md' | 'lg' / Radius", default: "'md' / 'full'", description: 'Track thickness and corner radius.' },
      { name: 'striped / indeterminate / disable-animation', type: 'boolean', default: 'false', description: 'Striped fill, unknown total state, or disable motion.' },
    ],
    example: `import '@umstack/web'

// <um-progress label="Importing courses" value="65" color="primary" show-value-label></um-progress>`,
  },
  {
    name: 'Spinner',
    slug: 'spinner',
    category: 'Feedback',
    description: 'Loading spinner with size and color options.',
    status: 'stable',
    props: [
      { name: 'variant', type: "'default' | 'gradient' | 'spinner' | 'simple' | 'wave' | 'dots'", default: "'default'", description: 'Spinner animation style.' },
      { name: 'color', type: "'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger'", default: "'primary'", description: 'Semantic color.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Spinner size.' },
      { name: 'label', type: 'string', default: "'Loading'", description: 'Visible label and accessible name for role="status".' },
      { name: 'disable-animation', type: 'boolean', default: 'false', description: 'Disable spinner animation.' },
    ],
    example: `import '@umstack/web'

// <um-spinner color="primary" label="Loading courses"></um-spinner>`,
  },
  {
    name: 'ProgressCircle',
    slug: 'progress-circle',
    category: 'Feedback',
    description: 'Circular progress indicator with customizable value and color.',
    status: 'stable',
    props: [
      { name: 'value / min / max', type: 'number', default: '0 / 0 / 100', description: 'Current progress value and numeric range.' },
      { name: 'stroke-width', type: 'number', default: '3', description: 'SVG ring stroke width.' },
      { name: 'label', type: 'string', default: "'Progress'", description: 'Accessible name for the native progress element.' },
      { name: 'color', type: "'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger'", default: "'primary'", description: 'Semantic color.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Ring diameter scale.' },
      { name: 'indeterminate / disable-animation', type: 'boolean', default: 'false', description: 'Unknown total state or disable transitions.' },
    ],
    example: `import '@umstack/web'

// <um-progress-circle label="Indexing files" value="72" color="success">72%</um-progress-circle>`,
  },
  {
    name: 'Skeleton',
    slug: 'skeleton',
    category: 'Feedback',
    description: 'Content placeholder with shimmer animation.',
    status: 'stable',
    props: [
      { name: 'loaded', type: 'boolean', default: 'false', description: 'Reveal wrapped content once loading completes. Framework adapters: isLoaded.' },
      { name: 'radius', type: "'none' | 'sm' | 'md' | 'lg' | 'full'", description: 'Placeholder corner radius.' },
      { name: 'disable-animation', type: 'boolean', default: 'false', description: 'Disable shimmer motion.' },
    ],
    example: `import '@umstack/web'

// <um-skeleton radius="md"><p>12 courses available.</p></um-skeleton>`,
  },
  {
    name: 'Banner',
    slug: 'banner',
    category: 'Feedback',
    description: 'Full-width static announcement or status bar with optional actions and dismissal.',
    status: 'stable',
    props: [
      { name: 'label / aria-label / aria-labelledby', type: 'string', default: "'Announcement'", description: 'Accessible name for the banner region landmark.' },
      { name: 'color', type: "'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger'", default: "'default'", description: 'Semantic color.' },
      { name: 'dismissible', type: 'boolean', default: 'false', description: 'Show a native close button that hides the banner once.' },
      { name: 'close-label', type: 'string', default: "'Dismiss'", description: 'Accessible label for the close button. Framework adapters: closeLabel.' },
      { name: 'slot="actions"', type: 'content', description: 'Optional action controls rendered beside the banner message.' },
      { name: 'um-dismiss', type: 'CustomEvent', description: 'Cancelable event dispatched once before hiding. Framework adapters: onDismiss.' },
    ],
    example: `import '@umstack/web'

// <um-banner label="Maintenance" color="warning" dismissible close-label="Hide notice">
//   Scheduled maintenance tonight at 23:00 UTC.
//   <um-button slot="actions" size="sm" variant="bordered">Status</um-button>
// </um-banner>`,
  },
  {
    name: 'EmptyState',
    slug: 'empty-state',
    category: 'Feedback',
    description: 'UMSystem empty collection message with framed and unframed layouts and optional actions. Available in all seven adapters; use the framework selector below.',
    status: 'stable',
    props: [
      { name: 'title / description', type: 'string', description: 'Heading and associated supporting text. Remix title also accepts JSX.' },
      { name: 'size', type: "'default' | 'compact'", default: "'default'", description: 'Icon, text, and spacing scale.' },
      { name: 'variant', type: "'framed' | 'unframed'", default: "'framed'", description: 'Dashed card frame or an open empty content area.' },
      { name: 'heading-level', type: '1 | 2 | 3 | 4 | 5 | 6', default: '3', description: 'Semantic heading level. Remix: headingLevel.' },
      { name: 'shadow', type: 'Shadow', description: 'Frame shadow.' },
      { name: 'disable-animation', type: 'boolean', default: 'false', description: 'Disable the entry animation. Reduced motion preferences are also respected. Remix: disableAnimation.' },
      { name: 'slot="icon" / "title" / "description" / "action"', type: 'content', description: 'Decorative icon, rich text, and interactive next action. Text slots override attributes. Remix: icon / title / description / action.' },
    ],
    example: `import '@umstack/web'

// <um-empty-state title="No courses yet" description="Create your first course.">
//   <um-button slot="action" color="primary" variant="flat">Create course</um-button>
// </um-empty-state>`,
  },

  // ── Navigation ───────────────────────────────────────────
  {
    name: 'Tabs',
    slug: 'tabs',
    category: 'Navigation',
    description: 'Tabbed navigation with content panels.',
    status: 'stable',
    props: [
      { name: 'selected-key / default-selected-key', type: 'string', description: 'Controlled selection or initial uncontrolled key. Remix: selectedKey / defaultSelectedKey.' },
      { name: 'keyboard-activation', type: "'automatic' | 'manual'", default: "'automatic'", description: 'Web/Remix: manual mode moves focus with arrows and activates with Enter or Space. Remix: keyboardActivation.' },
      { name: 'selection-change', type: 'CustomEvent<{ key: string }>', description: 'Web selection request. Remix: onSelectionChange(key); controlled owners must accept the new key.' },
      { name: 'TabList: vertical / aria-label', type: 'boolean / string', description: 'Choose vertical arrow navigation and name the tab list. Remix: vertical / ariaLabel.' },
      { name: 'Tab: tab-id / disabled', type: 'string / boolean', description: 'Stable panel key and unavailable state. Remix: id / disabled. Horizontal arrow navigation respects RTL.' },
    ],
    example: `import '@umstack/web'

// <um-tabs default-selected-key="summary">
//   <um-tab-list aria-label="Course sections">
//     <um-tab tab-id="summary">Summary</um-tab>
//     <um-tab tab-id="schedule">Schedule</um-tab>
//   </um-tab-list>
//   <um-tab-panel tab-id="summary">Course overview.</um-tab-panel>
//   <um-tab-panel tab-id="schedule">Sessions and deadlines.</um-tab-panel>
// </um-tabs>`,
  },
  {
    name: 'Accordion',
    slug: 'accordion',
    category: 'Navigation',
    description: 'Native expandable sections with progressive open/close motion, reduced-motion support, and an animation opt-out.',
    status: 'stable',
    props: [
      { name: 'selection-mode', type: "'single' | 'multiple'", default: "'multiple'", description: 'Web/Remix group expansion policy. Remix: selectionMode.' },
      { name: 'selected-keys / default-selected-keys', type: 'JSON string[]', description: 'Web/Remix controlled or initial expanded keys. Web properties and Remix props: selectedKeys / defaultSelectedKeys.' },
      { name: 'disabled-keys', type: 'JSON string[]', description: 'Prevent activation of keyed items. Web property and Remix prop: disabledKeys.' },
      { name: 'disallow-empty-selection', type: 'boolean', default: 'false', description: 'Keep the final expanded item open during user interaction. Remix: disallowEmptySelection.' },
      { name: 'selection-change', type: 'CustomEvent<{ keys: string[] }>', description: 'Web group expansion request; Remix: onSelectionChange(keys). Controlled owners accept by updating selectedKeys.' },
      { name: 'AccordionItem: item-key', type: 'string', description: 'Stable group identity. Remix: itemKey.' },
      { name: 'AccordionItem.open / defaultOpen', type: 'boolean', description: 'Remix controlled expansion or initial uncontrolled expansion.' },
      { name: 'AccordionItem.onOpenChange', type: '(open: boolean) => void', description: 'Remix expansion request from pointer or keyboard activation. Controlled owners accept changes by updating open.' },
      { name: 'AccordionItem.disabled', type: 'boolean', default: 'false', description: 'Prevent expansion requests and exclude the trigger from arrow-key navigation.' },
    ],
    example: `import '@umstack/web'

// <um-accordion>
//   <um-accordion-item title="Course dates" default-open>Starts September 8.</um-accordion-item>
//   <um-accordion-item title="Assessment">Final project due December 4.</um-accordion-item>
// </um-accordion>`,
  },
  {
    name: 'Breadcrumb',
    slug: 'breadcrumb',
    category: 'Navigation',
    description: 'Hierarchical navigation path indicator.',
    status: 'stable',
    props: [
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Breadcrumb text size.' },
      { name: 'color', type: "'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger'", description: 'Semantic link color.' },
      { name: 'radius', type: "'none' | 'sm' | 'md' | 'lg' | 'full'", description: 'Corner radius for bordered breadcrumb styles.' },
      { name: 'underline', type: "'always' | 'hover' | 'active' | 'focus'", description: 'Link underline behavior.' },
      { name: 'disabled', type: 'boolean', default: 'false', description: 'Visually disable the breadcrumb trail.' },
      { name: 'BreadcrumbItem: href / current / separator / disabled', type: 'string / boolean / string / boolean', description: 'Link destination, aria-current="page" marker, custom separator text, and item disabled state.' },
    ],
    example: `import '@umstack/web'

// <um-breadcrumbs>
//   <um-breadcrumb-item href="/courses">Courses</um-breadcrumb-item>
//   <um-breadcrumb-item current>Linear Algebra</um-breadcrumb-item>
// </um-breadcrumbs>`,
  },
  {
    name: 'Navbar',
    slug: 'navbar',
    category: 'Navigation',
    description: 'Top navigation bar with brand, content, and responsive menu.',
    status: 'stable',
    props: [
      { name: 'position', type: "'static' | 'sticky'", description: 'Header positioning mode.' },
      { name: 'max-width', type: "'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full'", default: "'lg'", description: 'Maximum width of the inner navbar container.' },
      { name: 'bordered / blurred', type: 'boolean', default: 'false', description: 'Add a bottom border or translucent backdrop blur.' },
      { name: 'NavbarContent: justify', type: "'start' | 'center' | 'end'", description: 'Alignment of a navbar content group.' },
      { name: 'NavbarItem: active', type: 'boolean', default: 'false', description: 'Highlight the active navigation item.' },
      { name: 'NavbarMenuToggle / NavbarMenu: is-open', type: 'boolean', default: 'false', description: 'Open state synchronized within the same navbar; Escape closes and returns focus.' },
    ],
    example: `import '@umstack/web'

// <um-navbar bordered>
//   <um-navbar-brand><a href="/">Course portal</a></um-navbar-brand>
//   <um-navbar-content justify="end">
//     <um-navbar-item active><a href="/courses" aria-current="page">Courses</a></um-navbar-item>
//     <um-navbar-menu-toggle></um-navbar-menu-toggle>
//   </um-navbar-content>
//   <um-navbar-menu><a href="/reports" role="menuitem">Reports</a></um-navbar-menu>
// </um-navbar>`,
  },
  {
    name: 'Link',
    slug: 'link',
    category: 'Navigation',
    description: 'Styled anchor link with color, underline, and external support.',
    status: 'stable',
    props: [
      { name: 'href', type: 'string', description: 'Native anchor destination. Omitted while disabled.' },
      { name: 'color', type: "'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'foreground'", default: "'primary'", description: 'Link color.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Link text size.' },
      { name: 'underline', type: "'none' | 'always' | 'hover' | 'active' | 'focus'", default: "'none'", description: 'Underline behavior.' },
      { name: 'block / disabled / disable-animation', type: 'boolean', default: 'false', description: 'Padded block hover surface, disabled state, or motion opt-out.' },
      { name: 'external / show-anchor-icon', type: 'boolean', default: 'false / true', description: 'Open in a new tab with rel="noreferrer" and optional external-link icon.' },
      ...remixNavigationProps,
      { name: 'prefetch', type: "'intent' | 'viewport'", description: 'Remix: opt-in frame prefetching when the host application runs the Remix navigation runtime.' },
    ],
    example: `import '@umstack/web'

// <um-link href="/courses" underline="hover">Browse courses</um-link>
// <um-link href="https://example.com" external>Documentation</um-link>`,
  },
  {
    name: 'Menu',
    slug: 'menu',
    category: 'Navigation',
    description: 'Keyboard-accessible actions, radio choices, and checkbox choices with named sections.',
    status: 'stable',
    props: [...collectionProps,
      { name: 'close-on-select', type: 'boolean', default: 'true', description: 'Request close after activation. Web: close-on-select="false" keeps selection menus open. Remix: closeOnSelect.' },
      { name: 'um-close', type: "CustomEvent<{ reason: 'select' | 'escape' | 'tab' }>", description: 'The overlay owner handles dismissal and restoring focus. Remix: onClose(reason).' },
    ],
    example: `import '@umstack/web'

// <um-menu label="File actions">
//   <um-menu-item value="new">New file</um-menu-item>
//   <um-menu-item value="delete" danger>Delete</um-menu-item>
// </um-menu>`,
  },
  {
    name: 'Pagination',
    slug: 'pagination',
    category: 'Navigation',
    description: 'Page navigation with keyboard controls, ellipsis jumps, and compact mode.',
    status: 'stable',
    props: [
      { name: 'total', type: 'number', default: '1', description: 'Total pages (at least one).' },
      { name: 'page', type: 'number', default: '1', description: 'Current page, clamped to the available pages.' },
      { name: 'siblings', type: 'number', default: '1', description: 'Pages shown beside the current page.' },
      { name: 'boundaries', type: 'number', default: '1', description: 'Pages always shown at each boundary.' },
      { name: 'show-controls', type: 'boolean', default: 'false', description: 'Show previous and next buttons.' },
      { name: 'compact', type: 'boolean', default: 'false', description: 'Show only controls and the page count.' },
      { name: 'loop', type: 'boolean', default: 'false', description: 'Wrap at the first and last page.' },
      { name: 'disabled', type: 'boolean', default: 'false', description: 'Disable page changes.' },
      { name: 'um-change', type: 'CustomEvent<{ page: number }>', description: 'Emitted once for each user page change.' },
      { name: 'defaultPage', type: 'number', default: '1', description: 'Remix/Vue/Svelte: initial uncontrolled page, read once.' },
      { name: 'onPageChange / @page-change', type: '(page: number) => void', description: 'Remix/Svelte callback or Vue event. Controlled owners decide whether to accept the request. Vue also supports v-model:page.' },
      { name: 'dotsJump', type: 'number', default: '5', description: 'Page count for ellipsis jumps, clamped at the boundaries. Web: dots-jump.' },
      { name: 'size / color / radius', type: 'Size / SemanticColor / Radius', description: 'Shared sizes, semantic colors, and radii in Web, Remix, Vue, Svelte, and Solid.' },
      { name: 'getItemAriaLabel', type: '(value, destination) => string', description: 'Localize every page, control, and ellipsis label. Web callback property; Remix/Vue/Svelte/Solid prop.' },
      { name: 'classNames', type: '{ base?, item?, previous?, next?, summary? }', description: 'Remix/Vue/Svelte/Solid: classes for navigation, native buttons, and compact summary.' },
      { name: 'item / summary', type: 'Vue scoped slots / Svelte snippets', description: 'Customize button content or the compact live summary. Remix/Solid: renderItem / renderSummary. Native button behavior remains in the adapter.' },
    ],
    example: `import '@umstack/web'

// <um-pagination label="Course results" total="12" page="3" show-controls></um-pagination>`,
  },
  {
    name: 'Stepper',
    slug: 'stepper',
    category: 'Navigation',
    description: 'UMSystem wizard navigation with current, completed, and error states and progress animations. Available in all seven adapters; use the framework selector below.',
    status: 'stable',
    props: [
      { name: 'active-step / default-active-step', type: 'string', description: 'Current step value or initial uncontrolled selection. Remix: activeStep / defaultActiveStep.' },
      { name: 'label', type: 'string', description: 'Accessible name for the step navigation.' },
      { name: 'orientation', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: 'Step and connector layout.' },
      { name: 'disabled / error / disable-animation', type: 'boolean', default: 'false', description: 'Prevent step changes, mark the current step invalid, or disable progress animations. Remix: disableAnimation.' },
      { name: 'item: value / title / description', type: 'string', description: 'Stable step identity and visible text. Remix StepperItem title and description also accept JSX.' },
      { name: 'item: completed / error / error-message / disabled', type: 'boolean / string', description: 'Override completion, show validation feedback, or prevent selecting the step. Remix: errorMessage.' },
      { name: 'item: panel-id', type: 'string', description: 'Associate the step button with its content panel through aria-controls. Remix: panelId.' },
      { name: 'item: aria-label', type: 'string', description: 'Override the generated accessible step name. Remix: ariaLabel.' },
      { name: 'item: slot="icon" / "title" / "description" / "error-message"', type: 'content', description: 'Decorative icon and rich step text. Text slots override attributes. Remix: icon / title / description / errorMessage.' },
      { name: 'um-change', type: 'CustomEvent<{ activeStep: string }>', description: 'User step selection request. Remix: onActiveStepChange(value). Controlled owners decide whether to accept it.' },
    ],
    example: `import '@umstack/web'

// <um-stepper label="Course setup" default-active-step="details">
//   <um-stepper-item value="details" title="Course details"></um-stepper-item>
//   <um-stepper-item value="students" title="Students"></um-stepper-item>
//   <um-stepper-item value="review" title="Review"></um-stepper-item>
// </um-stepper>`,
  },
  {
    name: 'NavLink',
    slug: 'nav-link',
    category: 'Navigation',
    description: 'UMSystem sidebar link with an explicit active state, primary indicator, and hover animations. Available in all seven adapters; use the framework selector below.',
    status: 'stable',
    props: [
      ...remixNavigationProps,
      { name: 'prefetch', type: "'intent' | 'viewport'", description: 'Remix: opt-in prefetching; omitted for disabled links.' },
      { name: 'href', type: 'string', description: 'Native anchor destination. Routing and active matching remain with the application.' },
      { name: 'active', type: 'boolean', default: 'false', description: 'Apply the primary active surface and aria-current="page".' },
      { name: 'disabled', type: 'boolean', default: 'false', description: 'Prevent navigation and remove the link from keyboard tab order.' },
      { name: 'size', type: 'Size', default: "'md'", description: 'Navigation link spacing and type scale.' },
      { name: 'aria-label / title', type: 'string', description: 'Override the accessible name or provide a native title. Remix: ariaLabel / title.' },
      { name: 'disable-animation', type: 'boolean', default: 'false', description: 'Disable hover and press transforms. Reduced motion preferences are also respected. Remix: disableAnimation.' },
      { name: 'slot="icon" / "start" / "end" / default', type: 'content', description: 'Decorative icon, supplementary content, and rich link label. Remix: icon / startContent / endContent / children.' },
      { name: 'click / onClick', type: 'MouseEvent / (event: MouseEvent) => void', description: 'Native click event for application navigation or explicitly accepting an active page change.' },
    ],
    example: `import '@umstack/web'

// <nav aria-label="Course sections">
//   <um-nav-link href="/courses" active>Courses</um-nav-link>
//   <um-nav-link href="/students">Students</um-nav-link>
// </nav>`,
  },
  {
    name: 'SidebarNav',
    slug: 'sidebar-nav',
    category: 'Navigation',
    description: 'Vertical sidebar navigation with nested groups.',
    status: 'stable',
    props: [
      { name: 'label / aria-label / aria-labelledby', type: 'string', default: "'Navigation'", description: 'Accessible name for the navigation landmark.' },
      { name: 'SidebarNavGroup: title', type: 'string', description: 'Visible disclosure summary label for the group.' },
      { name: 'SidebarNavGroup: default-open', type: 'boolean', default: 'false', description: 'Initial open state of the native <details> group. Framework adapters: defaultOpen.' },
    ],
    example: `import '@umstack/web'

// <um-sidebar-nav label="Course sections">
//   <um-sidebar-nav-group title="Curriculum" default-open>
//     <um-nav-link href="/courses" active>Courses</um-nav-link>
//     <um-nav-link href="/modules">Modules</um-nav-link>
//   </um-sidebar-nav-group>
// </um-sidebar-nav>`,
  },

  // ── Overlay ──────────────────────────────────────────────
  {
    name: 'Modal',
    slug: 'modal',
    category: 'Overlay',
    description: 'Native modal dialog with controlled state, accessible labels, dismissal policies, and focus restoration.',
    status: 'stable',
    props: [
      ...dialogLifecycleProps,
      { name: 'size', type: "'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | 'full'", default: "'md'", description: 'Dialog max-width.' },
      { name: 'backdrop', type: "'transparent' | 'opaque' | 'blur'", default: "'opaque'", description: 'Backdrop style.' },
      { name: 'dismissable', type: 'boolean', default: 'true', description: 'Allow closing by clicking backdrop.' },
    ],
    example: `import '@umstack/web'

// <um-modal size="md" backdrop="opaque">
//   <um-modal-header>Title</um-modal-header>
//   <um-modal-body>Content</um-modal-body>
//   <um-modal-footer>Actions</um-modal-footer>
// </um-modal>`,
  },
  {
    name: 'Drawer',
    slug: 'drawer',
    category: 'Overlay',
    description: 'Modal panel that slides in from a screen edge.',
    status: 'stable',
    props: [
      ...dialogLifecycleProps,
      { name: 'placement', type: "'left' | 'right' | 'top' | 'bottom'", default: "'right'", description: 'Drawer edge.' },
      { name: 'dismissable / keyboardDismissDisabled', type: 'boolean', description: 'Current backdrop and Escape policy; both are enabled by default.' },
    ],
    example: `import '@umstack/web'

// <um-drawer placement="right" size="md">
//   <um-drawer-header>Course filters</um-drawer-header>
//   <um-drawer-body>Filter options.</um-drawer-body>
//   <um-drawer-footer><um-button data-dialog-close="done">Done</um-button></um-drawer-footer>
// </um-drawer>`,
  },
  {
    name: 'AlertDialog',
    slug: 'alert-dialog',
    category: 'Overlay',
    description: 'A modal confirmation with explicit actions and configurable dismissal.',
    status: 'stable',
    props: [
      ...dialogLifecycleProps,
      { name: 'dismissable / keyboardDismissDisabled', type: 'boolean', description: 'Web and Remix require opt-in for backdrop and Escape dismissal. Framework defaults vary.' },
    ],
    example: `import '@umstack/web'

// <um-alert-dialog initial-focus="#keep-draft">
//   <um-alert-dialog-header>
//     <um-alert-dialog-icon>!</um-alert-dialog-icon>
//     <um-alert-dialog-heading>Delete draft?</um-alert-dialog-heading>
//   </um-alert-dialog-header>
//   <um-alert-dialog-body>This action cannot be undone.</um-alert-dialog-body>
//   <um-alert-dialog-footer>
//     <um-button id="keep-draft" data-dialog-close="cancel">Keep draft</um-button>
//     <um-button color="danger" data-dialog-close="delete">Delete</um-button>
//   </um-alert-dialog-footer>
// </um-alert-dialog>`,
  },
  {
    name: 'Popover',
    slug: 'popover',
    category: 'Overlay',
    description: 'Floating content panel anchored to a trigger.',
    status: 'stable',
    props: [
      { name: 'open', type: 'boolean', default: 'false', description: 'Presence switches the popover to controlled mode (popover="manual").' },
      { name: 'placement', type: "'top' | 'bottom' | 'left' | 'right'", default: "'bottom'", description: 'Preferred anchor side for the popup.' },
      { name: 'show-arrow', type: 'boolean', default: 'false', description: 'Render a decorative directional arrow.' },
      { name: 'role', type: 'string', default: "'dialog'", description: 'ARIA role on the popup and matching aria-haspopup on the trigger.' },
      { name: 'disable-animation', type: 'boolean', default: 'false', description: 'Disable enter and exit transitions.' },
      { name: 'slot="trigger"', type: 'content', description: 'Trigger element; defaults to the first child element when omitted.' },
      { name: 'um-open-change', type: 'CustomEvent<{ open: boolean }>', description: 'Dispatched when the popover opens, closes, or requests dismissal.' },
    ],
    example: `import '@umstack/web'

// <um-popover placement="bottom" show-arrow>
//   <um-button slot="trigger" variant="bordered">Course details</um-button>
//   <p>Enrollment closes on Friday.</p>
// </um-popover>`,
  },
  {
    name: 'Tooltip',
    slug: 'tooltip',
    category: 'Overlay',
    description: 'Contextual text popup on hover or focus.',
    status: 'stable',
    props: [
      { name: 'content', type: 'string', description: 'Brief noninteractive tooltip text.' },
      { name: 'placement', type: 'TooltipPlacement', default: "'top'", description: 'Anchor placement such as top, bottom-start, left, or right-end.' },
      { name: 'color', type: "'default' | 'foreground' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger'", default: "'default'", description: 'Tooltip surface color.' },
      { name: 'radius', type: "'none' | 'sm' | 'md' | 'lg' | 'full'", default: "'sm'", description: 'Tooltip corner radius.' },
      { name: 'delay / close-delay', type: 'number', default: '0 / 0', description: 'Hover/focus open and close delays in milliseconds.' },
      { name: 'show-arrow / is-disabled / disable-animation', type: 'boolean', default: 'false', description: 'Display an arrow, suppress the tooltip, or disable transitions.' },
    ],
    example: `import '@umstack/web'

// <um-tooltip content="Downloads a CSV file" placement="top" show-arrow>
//   <um-button variant="bordered">Export roster</um-button>
// </um-tooltip>`,
  },
  {
    name: 'Dropdown',
    slug: 'dropdown',
    category: 'Overlay',
    description: 'Dropdown menu triggered by a button click.',
    status: 'stable',
    props: [
      { name: 'open', type: 'boolean', default: 'false', description: 'Presence switches the menu to controlled mode.' },
      { name: 'placement', type: "'top' | 'bottom' | 'left' | 'right'", description: 'Preferred anchor side for the menu.' },
      { name: 'disable-animation', type: 'boolean', default: 'false', description: 'Disable menu transitions.' },
      { name: 'slot="trigger"', type: 'content', description: 'Trigger element; non-item children form the trigger when omitted.' },
      { name: 'DropdownItem: active / disabled / danger', type: 'boolean', default: 'false', description: 'Menu item visual state and native disabled behavior.' },
      { name: 'um-open-change', type: 'CustomEvent<{ open: boolean }>', description: 'Dispatched when the menu opens, closes, or requests dismissal.' },
    ],
    example: `import '@umstack/web'

// <um-dropdown>
//   <um-button slot="trigger" variant="bordered">Course actions</um-button>
//   <um-dropdown-item>View syllabus</um-dropdown-item>
//   <um-dropdown-item danger>Archive course</um-dropdown-item>
// </um-dropdown>`,
  },

  // ── Hooks ────────────────────────────────────────────────
  {
    name: 'Hooks',
    slug: 'hooks',
    category: 'Hooks',
    description: 'Shared interaction and browser hooks built on @umstack/core primitives with automatic cleanup across every adapter.',
    status: 'stable',
    props: [
      { name: 'useDisclosure / injectDisclosure', type: '({ defaultOpen?, onOpenChange? }) => { isOpen, open, close, toggle, setOpen }', default: 'defaultOpen: false', description: 'Manage open/closed state with explicit helpers.' },
      { name: 'useCopy / injectCopy', type: '(text, { resetDelay?, disabled?, onCopy?, onCopyError? }) => { state, copy }', default: 'CopyController (2000 ms)', description: 'Copy text to the clipboard with idle, pending, copied, and error states.' },
      { name: 'useDebouncedValue / injectDebouncedValue', type: '(value, delay) => debouncedValue', default: 'Debouncer', description: 'Publish only the latest value after updates pause for the delay.' },
      { name: 'useHotkey / injectHotkey', type: '(hotkey, listener, options?) => void', default: 'bindHotkey', description: 'Bind keyboard shortcuts like mod+k with non-Latin physical-key fallback.' },
      { name: 'useInteractOutside / injectInteractOutside', type: '(targets, listener, { disabled? }) => void', default: 'observeInteractOutside', description: 'Detect completed pointer presses outside target elements without firing on scroll.' },
      { name: 'useElementSize / injectElementSize', type: '(target) => { width, height }', default: 'observeElementSize (0x0)', description: 'Observe an element border-box size with ResizeObserver.' },
      { name: 'useAnnouncer / injectAnnouncer', type: '() => announce(message, politeness?)', default: 'Announcer (polite)', description: 'Announce screen-reader status messages, relocating into open modal dialogs.' },
      { name: 'useMediaQuery / useReducedMotion', type: '(query, fallback?) => boolean', default: 'createMediaQuery', description: 'Track CSS media queries and prefers-reduced-motion safely during SSR.' },
    ],
    example: `import {
  Announcer,
  CopyController,
  Debouncer,
  bindHotkey,
  createMediaQuery,
  observeElementSize,
  observeInteractOutside,
  reducedMotionQuery,
} from '@umstack/core'

// Framework packages expose matching hooks (e.g. useDisclosure, useCopy,
// useDebouncedValue, useHotkey, useInteractOutside, useElementSize, useAnnouncer,
// useMediaQuery, useReducedMotion; Angular uses inject* names).`,
  },
]

export function getBySlug(slug: string): ComponentEntry | undefined {
  return registry.find((c) => c.slug === slug)
}
