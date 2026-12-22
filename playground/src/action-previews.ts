import { item, section, showcase } from './showcase'

/* ── Button ───────────────────────────────────── */

export function buttonPreview(c: HTMLElement) {
  const VARIANTS = ['solid', 'bordered', 'light', 'flat', 'faded', 'shadow', 'ghost'] as const
  const COLORS = ['default', 'primary', 'secondary', 'success', 'warning', 'danger'] as const

  c.innerHTML = showcase(
    section('Variants',
      VARIANTS.map(v =>
        item(v, `<um-button variant="${v}" color="primary">${v}</um-button>`)
      ).join('')
    ),
    section('Colors - solid',
      COLORS.map(color =>
        item(color, `<um-button variant="solid" color="${color}">${color}</um-button>`)
      ).join('')
    ),
    section('Colors - ghost',
      COLORS.map(color =>
        item(color, `<um-button variant="ghost" color="${color}">${color}</um-button>`)
      ).join('')
    ),
    section('Sizes', [
      item('sm', '<um-button variant="solid" color="primary" size="sm">Small</um-button>'),
      item('md', '<um-button variant="solid" color="primary" size="md">Medium</um-button>'),
      item('lg', '<um-button variant="solid" color="primary" size="lg">Large</um-button>'),
    ].join('')),
    section('Radius', [
      item('none', '<um-button variant="solid" color="primary" radius="none">Sharp</um-button>'),
      item('sm', '<um-button variant="solid" color="primary" radius="sm">Small</um-button>'),
      item('md', '<um-button variant="solid" color="primary" radius="md">Medium</um-button>'),
      item('lg', '<um-button variant="solid" color="primary" radius="lg">Large</um-button>'),
      item('full', '<um-button variant="solid" color="primary" radius="full">Pill</um-button>'),
    ].join('')),
    section('Icon only', [
      item('sm', '<um-button variant="solid" color="primary" size="sm" icon-only aria-label="close">&#10005;</um-button>'),
      item('md', '<um-button variant="solid" color="primary" size="md" icon-only aria-label="close">&#10005;</um-button>'),
      item('lg', '<um-button variant="solid" color="primary" size="lg" icon-only aria-label="close">&#10005;</um-button>'),
    ].join('')),
    section('Full width',
      '<um-button variant="solid" color="primary" full-width>Full width button</um-button>'
    ),
    section('Narrow container and long labels',
      '<div style="inline-size:20rem;max-inline-size:100%;min-inline-size:0"><um-button variant="solid" color="primary" full-width>Save changes and continue to the next section</um-button></div>'
    ),
    section('As anchor (href)', [
      item('anchor', '<um-button variant="flat" color="primary" href="#">Go to section</um-button>'),
    ].join('')),
    section('States', [
      item('loading', '<um-button variant="solid" color="primary" loading>Saving...</um-button>'),
      item('loading end', '<um-button variant="solid" color="primary" loading spinner-placement="end">Processing</um-button>'),
      item('disabled', '<um-button variant="solid" color="primary" disabled>Disabled</um-button>'),
    ].join('')),
    section('Button Group',
      `<um-button-group variant="bordered" color="primary">
        <um-button variant="bordered" color="primary">Left</um-button>
        <um-button variant="bordered" color="primary">Center</um-button>
        <um-button variant="bordered" color="primary">Right</um-button>
      </um-button-group>`
    ),
  )
}

/* ── IconButton ───────────────────────────────── */

export function iconButtonPreview(c: HTMLElement) {
  const COLORS = ['default', 'primary', 'secondary', 'success', 'warning', 'danger'] as const
  const VARIANTS = ['solid', 'bordered', 'light', 'flat', 'faded', 'shadow', 'ghost'] as const
  const heart = '&#9825;'

  c.innerHTML = showcase(
    section('Variants',
      VARIANTS.map(v =>
        item(v, `<um-button variant="${v}" color="primary" icon-only aria-label="${v}">${heart}</um-button>`)
      ).join('')
    ),
    section('Colors',
      COLORS.map(color =>
        item(color, `<um-button variant="solid" color="${color}" icon-only aria-label="${color}">${heart}</um-button>`)
      ).join('')
    ),
    section('Sizes', [
      item('sm', `<um-button variant="solid" color="primary" size="sm" icon-only aria-label="sm">${heart}</um-button>`),
      item('md', `<um-button variant="solid" color="primary" size="md" icon-only aria-label="md">${heart}</um-button>`),
      item('lg', `<um-button variant="solid" color="primary" size="lg" icon-only aria-label="lg">${heart}</um-button>`),
    ].join('')),
    section('States', [
      item('loading', `<um-button variant="solid" color="primary" icon-only loading aria-label="loading">${heart}</um-button>`),
      item('disabled', `<um-button variant="solid" color="primary" icon-only disabled aria-label="disabled">${heart}</um-button>`),
    ].join('')),
  )
}

/* ── Toggle (alias to toggle-button) ──────────── */

export function togglePreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Basic toggle', [
      item('default', '<um-toggle-button>Toggle me</um-toggle-button>'),
      item('selected', '<um-toggle-button selected>On</um-toggle-button>'),
      item('disabled', '<um-toggle-button disabled>Disabled</um-toggle-button>'),
    ].join('')),
    section('Colors',
      ['default', 'primary', 'secondary', 'success', 'warning', 'danger']
        .map(color => item(color, `<um-toggle-button color="${color}" selected>${color}</um-toggle-button>`))
        .join('')
    ),
  )
}

/* ── ButtonGroup ──────────────────────────────── */

export function buttonGroupPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Default',
      `<um-button-group>
        <um-button>One</um-button>
        <um-button>Two</um-button>
        <um-button>Three</um-button>
      </um-button-group>`
    ),
    section('Variants', [
      item('solid', `<um-button-group>
        <um-button variant="solid" color="primary">A</um-button>
        <um-button variant="solid" color="primary">B</um-button>
        <um-button variant="solid" color="primary">C</um-button>
      </um-button-group>`),
      item('bordered', `<um-button-group>
        <um-button variant="bordered" color="primary">A</um-button>
        <um-button variant="bordered" color="primary">B</um-button>
        <um-button variant="bordered" color="primary">C</um-button>
      </um-button-group>`),
      item('flat', `<um-button-group>
        <um-button variant="flat" color="primary">A</um-button>
        <um-button variant="flat" color="primary">B</um-button>
        <um-button variant="flat" color="primary">C</um-button>
      </um-button-group>`),
      item('ghost', `<um-button-group>
        <um-button variant="ghost" color="primary">A</um-button>
        <um-button variant="ghost" color="primary">B</um-button>
        <um-button variant="ghost" color="primary">C</um-button>
      </um-button-group>`),
    ].join('')),
    section('Sizes', [
      item('sm', `<um-button-group>
        <um-button variant="solid" color="primary" size="sm">One</um-button>
        <um-button variant="solid" color="primary" size="sm">Two</um-button>
      </um-button-group>`),
      item('md', `<um-button-group>
        <um-button variant="solid" color="primary" size="md">One</um-button>
        <um-button variant="solid" color="primary" size="md">Two</um-button>
      </um-button-group>`),
      item('lg', `<um-button-group>
        <um-button variant="solid" color="primary" size="lg">One</um-button>
        <um-button variant="solid" color="primary" size="lg">Two</um-button>
      </um-button-group>`),
    ].join('')),
    section('Icon-only group',
      `<um-button-group>
        <um-button variant="bordered" color="primary" icon-only aria-label="left">&#8592;</um-button>
        <um-button variant="bordered" color="primary" icon-only aria-label="up">&#8593;</um-button>
        <um-button variant="bordered" color="primary" icon-only aria-label="down">&#8595;</um-button>
        <um-button variant="bordered" color="primary" icon-only aria-label="right">&#8594;</um-button>
      </um-button-group>`
    ),
  )
}
