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
] as const

export const registry: ComponentEntry[] = [
  // ── Actions ──────────────────────────────────────────────
  {
    name: 'Button',
    slug: 'button',
    category: 'Actions',
    description: 'Primary action trigger with multiple variants, colors, and sizes.',
    status: 'stable',
    props: [
      { name: 'variant', type: "'solid' | 'bordered' | 'light' | 'flat' | 'faded' | 'shadow' | 'ghost'", default: "'flat'", description: 'Visual style variant.' },
      { name: 'color', type: "'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger'", default: "'default'", description: 'Semantic color.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Button size.' },
      { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the button.' },
      { name: 'loading', type: 'boolean', default: 'false', description: 'Shows spinner and disables interaction.' },
      { name: 'href', type: 'string', description: 'Renders as anchor element when provided.' },
    ],
    example: `import { createRoot } from '@remix-run/component'
import { Button } from 'library'

let root = createRoot(document.getElementById('app')!)
let Btn = Button as any
root.render(<Btn>Click me</Btn>)`,
  },
  {
    name: 'IconButton',
    slug: 'icon-button',
    category: 'Actions',
    description: 'Compact button that displays only an icon.',
    status: 'planned',
    props: [
      { name: 'icon', type: 'string', description: 'Icon name or SVG string.' },
      { name: 'label', type: 'string', description: 'Accessible label.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Button size.' },
    ],
  },
  {
    name: 'Toggle',
    slug: 'toggle',
    category: 'Actions',
    description: 'A boolean toggle button component.',
    status: 'stable',
    props: [
      { name: 'defaultActive', type: 'boolean', default: 'false', description: 'Initial active state.' },
      { name: 'onToggle', type: '(active: boolean) => void', description: 'Callback fired when the toggle state changes.' },
    ],
    example: `import { createRoot } from '@remix-run/component'
import { Toggle } from 'library'

let root = createRoot(document.getElementById('app')!)
root.render(<Toggle onToggle={(v) => console.log(v)} />)`,
  },
  {
    name: 'ButtonGroup',
    slug: 'button-group',
    category: 'Actions',
    description: 'Groups related buttons with shared styling and spacing.',
    status: 'planned',
  },
  {
    name: 'CopyButton',
    slug: 'copy-button',
    category: 'Actions',
    description: 'Copies text to clipboard with visual confirmation.',
    status: 'planned',
  },
  {
    name: 'FloatingAction',
    slug: 'floating-action',
    category: 'Actions',
    description: 'Fixed-position action button for primary app actions.',
    status: 'planned',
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
    example: `import { createRoot } from '@remix-run/component'
import { Input } from 'library'

let root = createRoot(document.getElementById('app')!)
let Field = Input as any
root.render(<Field label="Email" placeholder="you@example.com" />)`,
  },
  {
    name: 'TextArea',
    slug: 'textarea',
    category: 'Forms',
    description: 'Multi-line text input with auto-resize support.',
    status: 'planned',
  },
  {
    name: 'Select',
    slug: 'select',
    category: 'Forms',
    description: 'Dropdown selection with search and custom rendering.',
    status: 'planned',
  },
  {
    name: 'Checkbox',
    slug: 'checkbox',
    category: 'Forms',
    description: 'Boolean checkbox with indeterminate state support.',
    status: 'planned',
  },
  {
    name: 'Radio',
    slug: 'radio',
    category: 'Forms',
    description: 'Radio button group for single-option selection.',
    status: 'planned',
  },
  {
    name: 'Switch',
    slug: 'switch',
    category: 'Forms',
    description: 'Toggle switch for binary settings.',
    status: 'planned',
  },
  {
    name: 'Slider',
    slug: 'slider',
    category: 'Forms',
    description: 'Range input with customizable track and thumb.',
    status: 'planned',
  },
  {
    name: 'DatePicker',
    slug: 'date-picker',
    category: 'Forms',
    description: 'Calendar-based date selection with range support.',
    status: 'planned',
  },
  {
    name: 'FileUpload',
    slug: 'file-upload',
    category: 'Forms',
    description: 'Drag-and-drop file upload with progress indicators.',
    status: 'planned',
  },
  {
    name: 'SearchInput',
    slug: 'search-input',
    category: 'Forms',
    description: 'Search field with debounced input and clear button.',
    status: 'planned',
  },

  // ── Layout ───────────────────────────────────────────────
  {
    name: 'Stack',
    slug: 'stack',
    category: 'Layout',
    description: 'Vertical or horizontal flex layout with gap control.',
    status: 'planned',
    props: [
      { name: 'direction', type: "'horizontal' | 'vertical'", default: "'vertical'", description: 'Stack direction.' },
      { name: 'gap', type: 'string | number', default: '8', description: 'Gap between children in pixels.' },
      { name: 'align', type: "'start' | 'center' | 'end' | 'stretch'", default: "'stretch'", description: 'Cross-axis alignment.' },
    ],
  },
  {
    name: 'Grid',
    slug: 'grid',
    category: 'Layout',
    description: 'CSS grid layout with responsive column control.',
    status: 'planned',
  },
  {
    name: 'Container',
    slug: 'container',
    category: 'Layout',
    description: 'Centered content container with max-width constraints.',
    status: 'planned',
  },
  {
    name: 'Divider',
    slug: 'divider',
    category: 'Layout',
    description: 'Horizontal or vertical divider line.',
    status: 'planned',
  },
  {
    name: 'Spacer',
    slug: 'spacer',
    category: 'Layout',
    description: 'Flexible space filler for flex layouts.',
    status: 'planned',
  },
  {
    name: 'AspectRatio',
    slug: 'aspect-ratio',
    category: 'Layout',
    description: 'Constrains children to a specific aspect ratio.',
    status: 'planned',
  },
  {
    name: 'ScrollArea',
    slug: 'scroll-area',
    category: 'Layout',
    description: 'Custom-styled scrollable container.',
    status: 'planned',
  },

  // ── Data Display ─────────────────────────────────────────
  {
    name: 'Card',
    slug: 'card',
    category: 'Data Display',
    description: 'Versatile content container with header, body, and footer sections.',
    status: 'planned',
    props: [
      { name: 'variant', type: "'elevated' | 'outlined' | 'filled'", default: "'elevated'", description: 'Card visual style.' },
      { name: 'padding', type: 'string | number', default: '16', description: 'Internal padding.' },
    ],
  },
  {
    name: 'Avatar',
    slug: 'avatar',
    category: 'Data Display',
    description: 'User avatar with image, initials, or icon fallback.',
    status: 'planned',
  },
  {
    name: 'Badge',
    slug: 'badge',
    category: 'Data Display',
    description: 'Small status indicator for counts or labels.',
    status: 'planned',
  },
  {
    name: 'Tag',
    slug: 'tag',
    category: 'Data Display',
    description: 'Removable label for categorization and filtering.',
    status: 'planned',
  },
  {
    name: 'Counter',
    slug: 'counter',
    category: 'Data Display',
    description: 'An increment/decrement counter component.',
    status: 'stable',
    props: [
      { name: 'initial', type: 'number', default: '0', description: 'Starting count value.' },
      { name: 'step', type: 'number', default: '1', description: 'Amount to increment or decrement by.' },
    ],
    example: `import { createRoot } from '@remix-run/component'
import { Counter } from 'library'

let root = createRoot(document.getElementById('app')!)
root.render(<Counter initial={0} step={1} />)`,
  },
  {
    name: 'List',
    slug: 'list',
    category: 'Data Display',
    description: 'Structured list with dividers and action slots.',
    status: 'planned',
  },
  {
    name: 'Table',
    slug: 'table',
    category: 'Data Display',
    description: 'Data table with sorting, selection, and pagination.',
    status: 'planned',
  },
  {
    name: 'Stat',
    slug: 'stat',
    category: 'Data Display',
    description: 'Metric display with label, value, and trend indicator.',
    status: 'planned',
  },
  {
    name: 'Timeline',
    slug: 'timeline',
    category: 'Data Display',
    description: 'Vertical timeline of sequential events.',
    status: 'planned',
  },
  {
    name: 'KeyValue',
    slug: 'key-value',
    category: 'Data Display',
    description: 'Key-value pair display for metadata and details.',
    status: 'planned',
  },

  // ── Feedback ─────────────────────────────────────────────
  {
    name: 'Alert',
    slug: 'alert',
    category: 'Feedback',
    description: 'Contextual message for success, warning, error, or info.',
    status: 'planned',
    props: [
      { name: 'variant', type: "'info' | 'success' | 'warning' | 'error'", default: "'info'", description: 'Alert type.' },
      { name: 'title', type: 'string', description: 'Alert heading.' },
      { name: 'dismissible', type: 'boolean', default: 'false', description: 'Shows close button.' },
    ],
  },
  {
    name: 'Toast',
    slug: 'toast',
    category: 'Feedback',
    description: 'Temporary notification popup with auto-dismiss.',
    status: 'planned',
  },
  {
    name: 'Progress',
    slug: 'progress',
    category: 'Feedback',
    description: 'Determinate or indeterminate progress indicator.',
    status: 'planned',
  },
  {
    name: 'Spinner',
    slug: 'spinner',
    category: 'Feedback',
    description: 'Loading spinner with size and color options.',
    status: 'planned',
  },
  {
    name: 'Skeleton',
    slug: 'skeleton',
    category: 'Feedback',
    description: 'Content placeholder with shimmer animation.',
    status: 'planned',
  },
  {
    name: 'Banner',
    slug: 'banner',
    category: 'Feedback',
    description: 'Full-width announcement or status bar.',
    status: 'planned',
  },
  {
    name: 'EmptyState',
    slug: 'empty-state',
    category: 'Feedback',
    description: 'Placeholder for empty content areas with action prompts.',
    status: 'planned',
  },

  // ── Navigation ───────────────────────────────────────────
  {
    name: 'Tabs',
    slug: 'tabs',
    category: 'Navigation',
    description: 'Tabbed navigation with content panels.',
    status: 'planned',
    props: [
      { name: 'defaultValue', type: 'string', description: 'Initially active tab.' },
      { name: 'onChange', type: '(value: string) => void', description: 'Tab change handler.' },
    ],
  },
  {
    name: 'Breadcrumb',
    slug: 'breadcrumb',
    category: 'Navigation',
    description: 'Hierarchical navigation path indicator.',
    status: 'planned',
  },
  {
    name: 'Pagination',
    slug: 'pagination',
    category: 'Navigation',
    description: 'Page navigation with customizable page sizes.',
    status: 'planned',
  },
  {
    name: 'Stepper',
    slug: 'stepper',
    category: 'Navigation',
    description: 'Multi-step process indicator and navigator.',
    status: 'planned',
  },
  {
    name: 'NavLink',
    slug: 'nav-link',
    category: 'Navigation',
    description: 'Navigation link with active state detection.',
    status: 'planned',
  },
  {
    name: 'SidebarNav',
    slug: 'sidebar-nav',
    category: 'Navigation',
    description: 'Vertical sidebar navigation with nested groups.',
    status: 'planned',
  },

  // ── Overlay ──────────────────────────────────────────────
  {
    name: 'Modal',
    slug: 'modal',
    category: 'Overlay',
    description: 'Dialog overlay using native <dialog> with backdrop, focus trap, and CSS animations.',
    status: 'stable',
    props: [
      { name: 'open', type: 'boolean', default: 'false', description: 'Controls visibility.' },
      { name: 'onOpenChange', type: '(open: boolean) => void', description: 'Open/close state change handler.' },
      { name: 'size', type: "'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | 'full'", default: "'md'", description: 'Dialog max-width.' },
      { name: 'backdrop', type: "'transparent' | 'opaque' | 'blur'", default: "'opaque'", description: 'Backdrop style.' },
      { name: 'dismissable', type: 'boolean', default: 'true', description: 'Allow closing by clicking backdrop.' },
    ],
    example: `import { createRoot } from '@remix-run/component'
import { Modal, ModalHeader, ModalBody, ModalFooter } from 'library'

// Modal uses native <dialog> with showModal/close
// Compose with ModalHeader, ModalBody, ModalFooter slots`,
  },
  {
    name: 'Drawer',
    slug: 'drawer',
    category: 'Overlay',
    description: 'Slide-in panel from screen edge.',
    status: 'planned',
  },
  {
    name: 'Popover',
    slug: 'popover',
    category: 'Overlay',
    description: 'Floating content panel anchored to a trigger.',
    status: 'planned',
  },
  {
    name: 'Tooltip',
    slug: 'tooltip',
    category: 'Overlay',
    description: 'Contextual text popup on hover or focus.',
    status: 'planned',
  },
]

export function getBySlug(slug: string): ComponentEntry | undefined {
  return registry.find((c) => c.slug === slug)
}

export function getByCategory(category: string): ComponentEntry[] {
  return registry.filter((c) => c.category === category)
}
