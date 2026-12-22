import { withFrameworkPreview } from './framework-application-components'
import { withDialogFrameworkPreview } from './framework-dialogs'
import '@umstack/web'
import { workflowPreview } from './workflow-example'
import { mountRemixDialog } from './remix-dialogs'
import { copyButtonPreview, emptyStatePreview, navLinkPreview, searchInputPreview, statPreview, stepperPreview } from './umsystem-examples'
import {
  aspectRatioPreview,
  bannerPreview,
  containerPreview,
  counterPreview,
  floatingActionPreview,
  gridPreview,
  keyValuePreview,
  sidebarNavPreview,
  stackPreview,
  tagPreview,
  timelinePreview,
} from './layout-previews'
import { hooksPreview } from './hooks-preview'
import { item, section, showcase } from './showcase'
import type { UmAccordion, UmPagination, UmToastOptions, UmToastRegion } from '@umstack/web'

/* ── Helpers ───────────────────────────────────── */

function grid(content: string): string {
  return `<div class="showcase__grid">${content}</div>`
}

/* ── Button ───────────────────────────────────── */

function buttonPreview(c: HTMLElement) {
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

/* ── Input ────────────────────────────────────── */

function inputPreview(c: HTMLElement) {
  const VARIANTS = ['flat', 'bordered', 'faded', 'underlined'] as const
  const COLORS = ['default', 'primary', 'secondary', 'success', 'warning', 'danger'] as const

  c.innerHTML = showcase(
    section('Accessible descriptions',
      '<div><p id="input-accessibility-help">Use your work email address.</p><um-input label="Work email" type="email" aria-describedby="input-accessibility-help"></um-input></div>'
    ),
    section('Variants', grid(
      VARIANTS.map(v =>
        `<um-input variant="${v}" label-placement="outside" label="${v}" placeholder="${v} variant"></um-input>`
      ).join('')
    )),
    section('Label placements', grid([
      '<um-input variant="bordered" label-placement="inside" label="Inside" placeholder="Label inside field..."></um-input>',
      '<um-input variant="bordered" label-placement="outside" label="Outside" placeholder="Label above field..."></um-input>',
      '<um-input variant="bordered" label-placement="outside-left" label="Left" placeholder="Label left of field..."></um-input>',
    ].join(''))),
    section('Sizes', grid([
      '<um-input variant="bordered" size="sm" label-placement="outside" label="Small" placeholder="sm"></um-input>',
      '<um-input variant="bordered" size="md" label-placement="outside" label="Medium" placeholder="md"></um-input>',
      '<um-input variant="bordered" size="lg" label-placement="outside" label="Large" placeholder="lg"></um-input>',
    ].join(''))),
    section('Colors - bordered', grid(
      COLORS.map(color =>
        `<um-input variant="bordered" color="${color}" label-placement="outside" label="${color}" placeholder="Focus to see ${color} color"></um-input>`
      ).join('')
    )),
    section('Types', grid([
      '<um-input variant="bordered" type="email" label-placement="outside" label="Email" placeholder="you@example.com"></um-input>',
      '<um-input variant="bordered" type="password" label-placement="outside" label="Password" placeholder="••••••"></um-input>',
      '<um-input variant="bordered" type="number" label-placement="outside" label="Age" placeholder="0" min="0" max="120"></um-input>',
      '<um-input variant="bordered" type="url" label-placement="outside" label="Website" placeholder="https://"></um-input>',
      '<um-input variant="bordered" type="search" label-placement="outside" label="Search" placeholder="Search..."></um-input>',
    ].join(''))),
    section('States', grid([
      '<um-input variant="bordered" label-placement="outside" label="With error" placeholder="Invalid input" error-message="This field is required"></um-input>',
      '<um-input variant="bordered" label-placement="outside" label="Required" placeholder="Required field" required></um-input>',
      '<um-input variant="bordered" label-placement="outside" label="Disabled" placeholder="Cannot type here" disabled></um-input>',
      '<um-input variant="bordered" label-placement="outside" label="Readonly" value="Read only value" readonly></um-input>',
      '<um-input variant="bordered" label-placement="outside" label="No clear button" placeholder="clearable: false" clearable="false"></um-input>',
      '<um-input variant="bordered" label-placement="outside" label="With description" placeholder="Type something" description="Helper text below the field"></um-input>',
    ].join(''))),
  )
}

/* ── Textarea ─────────────────────────────────── */

function textareaPreview(c: HTMLElement) {
  const VARIANTS = ['flat', 'bordered', 'faded', 'underlined'] as const
  const COLORS = ['default', 'primary', 'secondary', 'success', 'warning', 'danger'] as const

  c.innerHTML = showcase(
    section('Variants', grid(
      VARIANTS.map(v =>
        `<um-textarea variant="${v}" label-placement="outside" label="${v}" placeholder="${v} variant"></um-textarea>`
      ).join('')
    )),
    section('Colors', grid(
      COLORS.map(color =>
        `<um-textarea variant="bordered" color="${color}" label-placement="outside" label="${color}" placeholder="Focus to see ${color}"></um-textarea>`
      ).join('')
    )),
    section('Sizes', grid([
      '<um-textarea variant="bordered" size="sm" label-placement="outside" label="Small" placeholder="sm"></um-textarea>',
      '<um-textarea variant="bordered" size="md" label-placement="outside" label="Medium" placeholder="md"></um-textarea>',
      '<um-textarea variant="bordered" size="lg" label-placement="outside" label="Large" placeholder="lg"></um-textarea>',
    ].join(''))),
    section('Label placements', grid([
      '<um-textarea variant="bordered" label-placement="inside" label="Inside" placeholder="Label inside..."></um-textarea>',
      '<um-textarea variant="bordered" label-placement="outside" label="Outside" placeholder="Label above..."></um-textarea>',
      '<um-textarea variant="bordered" label-placement="outside-left" label="Left" placeholder="Label left..."></um-textarea>',
    ].join(''))),
    section('Row count', grid([
      '<um-textarea variant="bordered" rows="2" label-placement="outside" label="2 rows" placeholder="Two rows"></um-textarea>',
      '<um-textarea variant="bordered" rows="5" label-placement="outside" label="5 rows" placeholder="Five rows"></um-textarea>',
      '<um-textarea variant="bordered" rows="8" label-placement="outside" label="8 rows" placeholder="Eight rows"></um-textarea>',
    ].join(''))),
    section('States', grid([
      '<um-textarea variant="bordered" label-placement="outside" label="With error" placeholder="Invalid" error-message="Please enter at least 10 characters"></um-textarea>',
      '<um-textarea variant="bordered" label-placement="outside" label="Disabled" placeholder="Disabled" disabled></um-textarea>',
      '<um-textarea variant="bordered" label-placement="outside" label="Readonly" value="This value cannot be edited." readonly></um-textarea>',
      '<um-textarea variant="bordered" label-placement="outside" label="With description" placeholder="Type here" description="Markdown supported"></um-textarea>',
    ].join(''))),
  )
}

/* ── Checkbox ─────────────────────────────────── */

function checkboxPreview(c: HTMLElement) {
  const COLORS = ['default', 'primary', 'secondary', 'success', 'warning', 'danger'] as const

  c.innerHTML = showcase(
    section('Colors',
      COLORS.map(color =>
        item(color, `<um-checkbox color="${color}" checked>${color}</um-checkbox>`)
      ).join('')
    ),
    section('Sizes', [
      item('sm', '<um-checkbox size="sm" checked color="primary">Small</um-checkbox>'),
      item('md', '<um-checkbox size="md" checked color="primary">Medium</um-checkbox>'),
      item('lg', '<um-checkbox size="lg" checked color="primary">Large</um-checkbox>'),
    ].join('')),
    section('States', [
      item('unchecked', '<um-checkbox color="primary">Unchecked</um-checkbox>'),
      item('checked', '<um-checkbox checked color="primary">Checked</um-checkbox>'),
      item('indeterminate', '<um-checkbox indeterminate color="primary">Indeterminate</um-checkbox>'),
      item('disabled', '<um-checkbox disabled checked color="primary">Disabled</um-checkbox>'),
    ].join('')),
    section('Line-through',
      item('line-through', '<um-checkbox color="primary" checked line-through>Completed task</um-checkbox>')
    ),
  )
}

/* ── Radio ────────────────────────────────────── */

function radioPreview(c: HTMLElement) {
  const COLORS = ['default', 'primary', 'secondary', 'success', 'warning', 'danger'] as const

  c.innerHTML = showcase(
    section('Radio group',
      `<um-radio-group name="fruits" orientation="vertical">
        <um-radio value="apple" checked>Apple</um-radio>
        <um-radio value="banana">Banana</um-radio>
        <um-radio value="cherry">Cherry</um-radio>
      </um-radio-group>`
    ),
    section('Horizontal',
      `<um-radio-group name="size" orientation="horizontal">
        <um-radio value="sm">Small</um-radio>
        <um-radio value="md" checked>Medium</um-radio>
        <um-radio value="lg">Large</um-radio>
      </um-radio-group>`
    ),
    section('Colors',
      COLORS.map(color =>
        item(color, `<um-radio-group name="color-${color}" color="${color}">
          <um-radio value="a" checked>${color}</um-radio>
        </um-radio-group>`)
      ).join('')
    ),
    section('Sizes',
      `<um-radio-group name="radio-sizes" orientation="horizontal">
        <um-radio value="sm" size="sm" checked>Small</um-radio>
        <um-radio value="md" size="md">Medium</um-radio>
        <um-radio value="lg" size="lg">Large</um-radio>
      </um-radio-group>`
    ),
    section('With description',
      `<um-radio-group name="plan" orientation="vertical">
        <um-radio value="free" description="Basic features only" checked>Free</um-radio>
        <um-radio value="pro" description="All features unlocked">Pro</um-radio>
      </um-radio-group>`
    ),
    section('States',
      `<um-radio-group name="radio-states" orientation="horizontal">
        <um-radio value="e" checked>Enabled</um-radio>
        <um-radio value="d" disabled>Disabled</um-radio>
        <um-radio value="dc" disabled checked>Disabled checked</um-radio>
      </um-radio-group>`
    ),
  )
}

/* ── Switch ───────────────────────────────────── */

function switchPreview(c: HTMLElement) {
  const COLORS = ['default', 'primary', 'secondary', 'success', 'warning', 'danger'] as const

  c.innerHTML = showcase(
    section('Colors',
      COLORS.map(color =>
        item(color, `<um-switch color="${color}" checked>${color}</um-switch>`)
      ).join('')
    ),
    section('Sizes', [
      item('sm', '<um-switch size="sm" color="primary" checked>Small</um-switch>'),
      item('md', '<um-switch size="md" color="primary" checked>Medium</um-switch>'),
      item('lg', '<um-switch size="lg" color="primary" checked>Large</um-switch>'),
    ].join('')),
    section('States', [
      item('checked', '<um-switch color="primary" checked>Checked</um-switch>'),
      item('unchecked', '<um-switch color="primary">Unchecked</um-switch>'),
      item('disabled on', '<um-switch color="primary" checked disabled>Disabled on</um-switch>'),
      item('disabled off', '<um-switch color="primary" disabled>Disabled off</um-switch>'),
      item('readonly', '<um-switch color="primary" checked readonly>Readonly</um-switch>'),
    ].join('')),
    section('Native form behavior', `
      <form data-switch-form class="preview-stack">
        <p id="switch-form-help">Submit to inspect checked values. Reset restores the initial selections.</p>
        <um-switch name="notifications" value="email" checked aria-describedby="switch-form-help">Email notifications</um-switch>
        <um-switch name="managed" value="enabled" checked readonly>Managed setting (read-only)</um-switch>
        <um-switch name="unavailable" value="enabled" checked readonly disabled>Unavailable setting (disabled)</um-switch>
        <div class="preview-row">
          <button type="submit" class="btn" data-variant="solid" data-color="primary">Read form values</button>
          <button type="reset" class="btn" data-variant="bordered">Reset settings</button>
        </div>
        <output data-switch-values aria-live="polite">Submit to read the form.</output>
      </form>
    `),
  )
  const form = c.querySelector<HTMLFormElement>('[data-switch-form]')!
  const result = form.querySelector<HTMLOutputElement>('[data-switch-values]')!
  const showValues = () => { result.textContent = JSON.stringify(Object.fromEntries(new FormData(form))) }
  const submit = (event: SubmitEvent) => { event.preventDefault(); showValues() }
  const reset = (event: Event) => queueMicrotask(() => {
    if (form.isConnected && !event.defaultPrevented) showValues()
  })
  form.addEventListener('submit', submit)
  form.addEventListener('reset', reset)
  return () => { form.removeEventListener('submit', submit); form.removeEventListener('reset', reset) }
}

/* ── Select ───────────────────────────────────── */

function selectPreview(c: HTMLElement) {
  const VARIANTS = ['flat', 'bordered', 'faded', 'underlined'] as const
  const COLORS = ['default', 'primary', 'secondary', 'success', 'warning', 'danger'] as const

  const options = JSON.stringify([
    { value: 'apple', label: 'Apple' },
    { value: 'banana', label: 'Banana' },
    { value: 'cherry', label: 'Cherry' },
    { value: 'grape', label: 'Grape' },
  ])
  const escaped = options.replace(/"/g, '&quot;')

  const markup = showcase(
    section('Variants', grid(
      VARIANTS.map(v =>
        `<um-select variant="${v}" label-placement="outside" label="${v}" placeholder="${v} variant" options="${escaped}"></um-select>`
      ).join('')
    )),
    section('Colors', grid(
      COLORS.map(color =>
        `<um-select variant="bordered" color="${color}" label-placement="outside" label="${color}" placeholder="Focus to see ${color}" options="${escaped}" value="banana"></um-select>`
      ).join('')
    )),
    section('Sizes', grid([
      `<um-select variant="bordered" size="sm" label-placement="outside" label="Small" placeholder="sm" options="${escaped}"></um-select>`,
      `<um-select variant="bordered" size="md" label-placement="outside" label="Medium" placeholder="md" options="${escaped}"></um-select>`,
      `<um-select variant="bordered" size="lg" label-placement="outside" label="Large" placeholder="lg" options="${escaped}"></um-select>`,
    ].join(''))),
    section('Label placements', grid([
      `<um-select variant="bordered" label-placement="inside" label="Inside" placeholder="Label inside..." options="${escaped}"></um-select>`,
      `<um-select variant="bordered" label-placement="outside" label="Outside" placeholder="Label above..." options="${escaped}"></um-select>`,
      `<um-select variant="bordered" label-placement="outside-left" label="Left" placeholder="Label left..." options="${escaped}"></um-select>`,
    ].join(''))),
    section('States', grid([
      `<um-select variant="bordered" label-placement="outside" label="Clearable" placeholder="Clear me" clearable options="${escaped}" value="banana"></um-select>`,
      `<um-select variant="bordered" label-placement="outside" label="With error" placeholder="Pick one" error-message="Selection required" options="${escaped}"></um-select>`,
      `<um-select variant="bordered" label-placement="outside" label="Required" placeholder="Required" required options="${escaped}"></um-select>`,
      `<um-select variant="bordered" label-placement="outside" label="Disabled" placeholder="Disabled" disabled options="${escaped}" value="apple"></um-select>`,
    ].join(''))),
    section('External label and instructions', `
      <form>
        <span id="delivery-label">Course delivery mode</span>
        <p id="delivery-help">Used for the course schedule.</p>
        <um-select variant="bordered" name="delivery" aria-labelledby="delivery-label" aria-describedby="delivery-help"
          description="Pick one delivery mode."
          options='[{"value":"online","label":"Online"},{"value":"campus","label":"On campus"}]'></um-select>
      </form>`),
  )
  c.innerHTML = markup
}

/* ── NumberInput ──────────────────────────────── */

function numberInputPreview(c: HTMLElement) {
  const VARIANTS = ['flat', 'bordered', 'faded', 'underlined'] as const
  const COLORS = ['default', 'primary', 'secondary', 'success', 'warning', 'danger'] as const

  c.innerHTML = showcase(
    section('Variants', grid(
      VARIANTS.map(v =>
        `<um-number-input variant="${v}" label-placement="outside" label="${v}" placeholder="0" value="${1}"></um-number-input>`
      ).join('')
    )),
    section('Colors', grid(
      COLORS.map(color =>
        `<um-number-input variant="bordered" color="${color}" label-placement="outside" label="${color}" placeholder="0" value="1"></um-number-input>`
      ).join('')
    )),
    section('Sizes', grid([
      '<um-number-input variant="bordered" size="sm" label-placement="outside" label="Small" placeholder="sm"></um-number-input>',
      '<um-number-input variant="bordered" size="md" label-placement="outside" label="Medium" placeholder="md"></um-number-input>',
      '<um-number-input variant="bordered" size="lg" label-placement="outside" label="Large" placeholder="lg"></um-number-input>',
    ].join(''))),
    section('Min / max / step',
      grid('<um-number-input variant="bordered" label-placement="outside" label="Quantity" placeholder="0" min="0" max="100" step="1"></um-number-input>')
    ),
    section('Fractional step',
      grid('<um-number-input variant="bordered" label-placement="outside" label="Step 0.5" min="0" max="10" step="0.5" value="2.5"></um-number-input>')
    ),
    section('Hide stepper',
      grid('<um-number-input variant="bordered" label-placement="outside" label="No stepper" placeholder="Type a number" hide-stepper></um-number-input>')
    ),
    section('Full width',
      '<um-number-input variant="bordered" label-placement="outside" label="Full width" placeholder="Type a number" full-width></um-number-input>'
    ),
    section('States', grid([
      '<um-number-input variant="bordered" label-placement="outside" label="With error" placeholder="0" error-message="Out of range"></um-number-input>',
      '<um-number-input variant="bordered" label-placement="outside" label="Disabled" placeholder="Disabled" disabled value="5"></um-number-input>',
      '<um-number-input variant="bordered" label-placement="outside" label="Readonly" value="42" readonly></um-number-input>',
    ].join(''))),
  )
}

/* ── Slider ───────────────────────────────────── */

function sliderPreview(c: HTMLElement) {
  const COLORS = ['default', 'primary', 'secondary', 'success', 'warning', 'danger'] as const

  c.innerHTML = showcase(
    section('Colors',
      COLORS.map(color =>
        item(color, `<um-slider color="${color}" value="60" label="${color}" show-value></um-slider>`)
      ).join('')
    ),
    section('Sizes', [
      item('sm', '<um-slider size="sm" color="primary" value="40" label="Small" show-value></um-slider>'),
      item('md', '<um-slider size="md" color="primary" value="60" label="Medium" show-value></um-slider>'),
      item('lg', '<um-slider size="lg" color="primary" value="80" label="Large" show-value></um-slider>'),
    ].join('')),
  )
}

/* ── ToggleButton ─────────────────────────────── */

function toggleButtonPreview(c: HTMLElement) {
  const COLORS = ['default', 'primary', 'secondary', 'success', 'warning', 'danger'] as const

  c.innerHTML = showcase(
    section('States', [
      item('default', '<um-toggle-button>Default</um-toggle-button>'),
      item('selected', '<um-toggle-button selected>Selected</um-toggle-button>'),
      item('disabled', '<um-toggle-button disabled>Disabled</um-toggle-button>'),
    ].join('')),
    section('Colors (selected)',
      COLORS.map(color =>
        item(color, `<um-toggle-button color="${color}" selected>${color}</um-toggle-button>`)
      ).join('')
    ),
    section('Sizes', [
      item('sm', '<um-toggle-button size="sm" selected>Small</um-toggle-button>'),
      item('md', '<um-toggle-button size="md" selected>Medium</um-toggle-button>'),
      item('lg', '<um-toggle-button size="lg" selected>Large</um-toggle-button>'),
    ].join('')),
    section('Toggle button group',
      `<um-toggle-button-group>
        <um-toggle-button selected>Bold</um-toggle-button>
        <um-toggle-button>Italic</um-toggle-button>
        <um-toggle-button>Underline</um-toggle-button>
      </um-toggle-button-group>`
    ),
    section('Group (exclusive)',
      `<um-toggle-button-group selection-mode="single">
        <um-toggle-button selected>Left</um-toggle-button>
        <um-toggle-button>Center</um-toggle-button>
        <um-toggle-button>Right</um-toggle-button>
      </um-toggle-button-group>`
    ),
  )
}

/* ── InputOtp ─────────────────────────────────── */

function inputOtpPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Length variants', [
      item('4 cells', '<um-input-otp length="4"></um-input-otp>'),
      item('6 cells', '<um-input-otp length="6"></um-input-otp>'),
    ].join('')),
    section('Sizes', [
      item('sm', '<um-input-otp length="6" size="sm"></um-input-otp>'),
      item('md', '<um-input-otp length="6" size="md"></um-input-otp>'),
      item('lg', '<um-input-otp length="6" size="lg"></um-input-otp>'),
    ].join('')),
    section('Variants', [
      item('flat', '<um-input-otp length="6" variant="flat"></um-input-otp>'),
      item('bordered', '<um-input-otp length="6" variant="bordered"></um-input-otp>'),
      item('faded', '<um-input-otp length="6" variant="faded"></um-input-otp>'),
      item('underlined', '<um-input-otp length="6" variant="underlined"></um-input-otp>'),
    ].join('')),
    section('Pre-filled',
      item('value', '<um-input-otp length="6" value="123456"></um-input-otp>')
    ),
  )
}

/* ── Card ─────────────────────────────────────── */

function cardPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('With header/body/footer',
      `<um-card shadow="md">
        <um-card-header>Card Title</um-card-header>
        <um-card-body>This is the card body with some content for demonstration.</um-card-body>
        <um-card-footer>Footer actions</um-card-footer>
      </um-card>`
    ),
    section('Shadow variants', [
      item('sm', `<um-card shadow="sm"><um-card-body>Shadow sm</um-card-body></um-card>`),
      item('md', `<um-card shadow="md"><um-card-body>Shadow md</um-card-body></um-card>`),
      item('lg', `<um-card shadow="lg"><um-card-body>Shadow lg</um-card-body></um-card>`),
    ].join('')),
    section('Hoverable & pressable', [
      item('hoverable', '<um-card shadow="md" hoverable><um-card-body>Hover me</um-card-body></um-card>'),
      item('pressable', '<um-card shadow="md" pressable><um-card-body>Press me</um-card-body></um-card>'),
    ].join('')),
  )
}

/* ── Avatar ───────────────────────────────────── */

function avatarPreview(c: HTMLElement) {
  const COLORS = ['default', 'primary', 'secondary', 'success', 'warning', 'danger'] as const

  c.innerHTML = showcase(
    section('Sizes', [
      item('sm', '<um-avatar name="John Doe" size="sm"></um-avatar>'),
      item('md', '<um-avatar name="John Doe" size="md"></um-avatar>'),
      item('lg', '<um-avatar name="John Doe" size="lg"></um-avatar>'),
    ].join('')),
    section('Colors',
      COLORS.map(color =>
        item(color, `<um-avatar name="${color}" color="${color}"></um-avatar>`)
      ).join('')
    ),
    section('Radius', [
      item('none', '<um-avatar name="NR" color="primary" radius="none"></um-avatar>'),
      item('sm', '<um-avatar name="SM" color="primary" radius="sm"></um-avatar>'),
      item('md', '<um-avatar name="MD" color="primary" radius="md"></um-avatar>'),
      item('lg', '<um-avatar name="LG" color="primary" radius="lg"></um-avatar>'),
      item('full', '<um-avatar name="FL" color="primary" radius="full"></um-avatar>'),
    ].join('')),
    section('With image',
      item('image', '<um-avatar id="avatar-image" src="/avatar-demo.svg" name="Ada Lovelace" alt="User avatar" size="lg" disable-animation></um-avatar>')
    ),
    section('Bordered',
      item('bordered', '<um-avatar name="BD" color="primary" bordered size="lg"></um-avatar>')
    ),
    section('Disabled',
      item('disabled', '<um-avatar name="DS" color="primary" disabled></um-avatar>')
    ),
    section('Avatar group',
      `<um-avatar-group id="avatar-team" max="3" label="Project team">
        <um-avatar name="Alice" color="primary"></um-avatar>
        <um-avatar name="Bob" color="secondary"></um-avatar>
        <um-avatar name="Charlie" color="success"></um-avatar>
        <um-avatar name="Diana" color="warning"></um-avatar>
        <um-avatar name="Eve" color="danger"></um-avatar>
      </um-avatar-group>
      <button type="button" id="avatar-expand">Show everyone</button>
      <button type="button" id="avatar-collapse">Show three</button>
      <button type="button" id="avatar-add">Add member</button>`
    ),
    section('Fallbacks', `<um-avatar id="avatar-fallback" src="data:image/png;base64,invalid" name="Élodie Smith" size="lg"></um-avatar>
      <button type="button" id="avatar-recover">Load portrait</button>
      <um-avatar name="Custom fallback"><strong slot="fallback">Guest</strong></um-avatar>
      <um-avatar alt="Anonymous avatar"></um-avatar>`),
  )
  const group = c.querySelector('#avatar-team')!
  c.querySelector('#avatar-expand')!.addEventListener('click', () => group.removeAttribute('max'))
  c.querySelector('#avatar-collapse')!.addEventListener('click', () => group.setAttribute('max', '3'))
  c.querySelector('#avatar-add')!.addEventListener('click', () => {
    const avatar = document.createElement('um-avatar')
    avatar.setAttribute('name', 'New member')
    group.append(avatar)
  })
  c.querySelector('#avatar-recover')!.addEventListener('click', () => c.querySelector('#avatar-fallback')!.setAttribute('src', '/avatar-demo.svg'))
}

function userPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Name and description', `<um-user name="Ada Lovelace" description="Mathematician" avatar-color="primary"></um-user>`),
    section('Rich content', `<um-user id="user-profile" name="Ada Lovelace" avatar-src="/avatar-demo.svg" avatar-color="primary" focusable>
      <a slot="description" href="#user" id="user-profile-link">View profile</a>
      <span>Online</span>
    </um-user>
    <button type="button" id="user-update">Change user</button>
    <output id="user-action" aria-live="polite"></output>`),
    section('Image fallback', `<um-user id="user-fallback" name="Grace Hopper" description="Computer scientist" avatar-src="data:image/png;base64,invalid" avatar-color="secondary"></um-user>
      <button type="button" id="user-recover">Load portrait</button>`),
    section('Custom avatar and name', `<um-user><span slot="avatar" aria-label="Team emblem" role="img">★</span><strong slot="name">Platform team</strong><span slot="description">Engineering</span></um-user>`),
  )
  c.querySelector('#user-profile-link')!.addEventListener('click', event => {
    event.preventDefault()
    c.querySelector('#user-action')!.textContent = 'Profile opened'
  })
  c.querySelector('#user-update')!.addEventListener('click', () => {
    const user = c.querySelector('#user-profile')!
    user.setAttribute('name', 'Katherine Johnson')
    user.setAttribute('avatar-color', 'success')
  })
  c.querySelector('#user-recover')!.addEventListener('click', () => c.querySelector('#user-fallback')!.setAttribute('avatar-src', '/avatar-demo.svg'))
}

/* ── Badge ────────────────────────────────────── */

function badgePreview(c: HTMLElement) {
  const COLORS = ['default', 'primary', 'secondary', 'success', 'warning', 'danger'] as const

  c.innerHTML = showcase(
    section('On button', [
      item('count', `<um-badge content="5" color="danger">
        <um-button variant="flat">Notifications</um-button>
      </um-badge>`),
      item('new', `<um-badge content="new" color="primary">
        <um-button variant="flat">Messages</um-button>
      </um-badge>`),
    ].join('')),
    section('Dot mode',
      item('dot', `<um-badge dot color="success">
        <um-avatar name="Online" color="default"></um-avatar>
      </um-badge>`)
    ),
    section('Variants', [
      item('solid', `<um-badge content="4" variant="solid" color="primary">
        <um-button variant="flat">Solid</um-button>
      </um-badge>`),
      item('flat', `<um-badge content="4" variant="flat" color="primary">
        <um-button variant="flat">Flat</um-button>
      </um-badge>`),
      item('faded', `<um-badge content="4" variant="faded" color="primary">
        <um-button variant="flat">Faded</um-button>
      </um-badge>`),
      item('shadow', `<um-badge content="4" variant="shadow" color="primary">
        <um-button variant="flat">Shadow</um-button>
      </um-badge>`),
    ].join('')),
    section('Colors',
      COLORS.map(color =>
        item(color, `<um-badge content="${color.charAt(0).toUpperCase()}" color="${color}">
          <um-button variant="flat" icon-only>&#9993;</um-button>
        </um-badge>`)
      ).join('')
    ),
    section('Sizes', [
      item('sm', `<um-badge content="3" size="sm" color="danger">
        <um-button variant="flat" size="sm">sm</um-button>
      </um-badge>`),
      item('md', `<um-badge content="3" size="md" color="danger">
        <um-button variant="flat">md</um-button>
      </um-badge>`),
      item('lg', `<um-badge content="3" size="lg" color="danger">
        <um-button variant="flat" size="lg">lg</um-button>
      </um-badge>`),
    ].join('')),
    section('Placements', [
      item('top-right', `<um-badge content="3" color="danger" placement="top-right">
        <um-button variant="flat" icon-only>&#9993;</um-button>
      </um-badge>`),
      item('top-left', `<um-badge content="3" color="danger" placement="top-left">
        <um-button variant="flat" icon-only>&#9993;</um-button>
      </um-badge>`),
      item('bottom-right', `<um-badge content="3" color="danger" placement="bottom-right">
        <um-button variant="flat" icon-only>&#9993;</um-button>
      </um-badge>`),
      item('bottom-left', `<um-badge content="3" color="danger" placement="bottom-left">
        <um-button variant="flat" icon-only>&#9993;</um-button>
      </um-badge>`),
    ].join('')),
    section('Shape', [
      item('rectangle', `<um-badge content="42" shape="rectangle" color="primary">
        <um-button variant="flat" icon-only>&#9993;</um-button>
      </um-badge>`),
      item('circle', `<um-badge content="9" shape="circle" color="primary">
        <um-button variant="flat" icon-only>&#9993;</um-button>
      </um-badge>`),
    ].join('')),
    section('With outline',
      item('show-outline', `<um-badge content="1" color="danger" show-outline>
        <um-button variant="flat" icon-only>&#9993;</um-button>
      </um-badge>`)
    ),
    section('Invisible',
      item('invisible', `<um-badge content="0" color="danger" invisible>
        <um-button variant="flat">Hidden badge</um-button>
      </um-badge>`)
    ),
  )
}

/* ── Chip ─────────────────────────────────────── */

function chipPreview(c: HTMLElement) {
  const VARIANTS = ['solid', 'bordered', 'light', 'flat', 'faded', 'shadow', 'dot'] as const
  const COLORS = ['default', 'primary', 'secondary', 'success', 'warning', 'danger'] as const

  c.innerHTML = showcase(
    section('Variants',
      VARIANTS.map(v =>
        item(v, `<um-chip variant="${v}" color="primary">${v}</um-chip>`)
      ).join('')
    ),
    section('Colors',
      COLORS.map(color =>
        item(color, `<um-chip variant="solid" color="${color}">${color}</um-chip>`)
      ).join('')
    ),
    section('Sizes', [
      item('sm', '<um-chip variant="solid" color="primary" size="sm">Small</um-chip>'),
      item('md', '<um-chip variant="solid" color="primary" size="md">Medium</um-chip>'),
      item('lg', '<um-chip variant="solid" color="primary" size="lg">Large</um-chip>'),
    ].join('')),
    section('Radius', [
      item('none', '<um-chip variant="solid" color="primary" radius="none">Sharp</um-chip>'),
      item('sm', '<um-chip variant="solid" color="primary" radius="sm">Small</um-chip>'),
      item('md', '<um-chip variant="solid" color="primary" radius="md">Medium</um-chip>'),
      item('lg', '<um-chip variant="solid" color="primary" radius="lg">Large</um-chip>'),
      item('full', '<um-chip variant="solid" color="primary" radius="full">Pill</um-chip>'),
    ].join('')),
    section('Closeable',
      item('closeable', '<um-chip variant="solid" color="primary" closeable>Closeable</um-chip>')
    ),
    section('With dot',
      item('dot', '<um-chip variant="dot" color="success">Active</um-chip>')
    ),
    section('Disabled',
      item('disabled', '<um-chip variant="solid" color="primary" disabled>Disabled</um-chip>')
    ),
  )
}

/* ── Table ────────────────────────────────────── */

function tablePreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Basic table',
      `<um-table>
        <um-table-header>
          <um-table-row>
            <um-table-column>Name</um-table-column>
            <um-table-column>Role</um-table-column>
            <um-table-column>Status</um-table-column>
          </um-table-row>
        </um-table-header>
        <um-table-body>
          <um-table-row>
            <um-table-cell>Alice Johnson</um-table-cell>
            <um-table-cell>Admin</um-table-cell>
            <um-table-cell>Active</um-table-cell>
          </um-table-row>
          <um-table-row>
            <um-table-cell>Bob Smith</um-table-cell>
            <um-table-cell>Editor</um-table-cell>
            <um-table-cell>Active</um-table-cell>
          </um-table-row>
          <um-table-row>
            <um-table-cell>Charlie Lee</um-table-cell>
            <um-table-cell>Viewer</um-table-cell>
            <um-table-cell>Inactive</um-table-cell>
          </um-table-row>
        </um-table-body>
      </um-table>`
    ),
    section('Striped',
      `<um-table striped>
        <um-table-header>
          <um-table-row>
            <um-table-column>Product</um-table-column>
            <um-table-column>Price</um-table-column>
          </um-table-row>
        </um-table-header>
        <um-table-body>
          <um-table-row><um-table-cell>Widget</um-table-cell><um-table-cell>$9.99</um-table-cell></um-table-row>
          <um-table-row><um-table-cell>Gadget</um-table-cell><um-table-cell>$19.99</um-table-cell></um-table-row>
          <um-table-row><um-table-cell>Doohickey</um-table-cell><um-table-cell>$4.99</um-table-cell></um-table-row>
        </um-table-body>
      </um-table>`
    ),
    section('Compact',
      `<um-table compact>
        <um-table-header>
          <um-table-row>
            <um-table-column>Key</um-table-column>
            <um-table-column>Value</um-table-column>
          </um-table-row>
        </um-table-header>
        <um-table-body>
          <um-table-row><um-table-cell>version</um-table-cell><um-table-cell>1.0.0</um-table-cell></um-table-row>
          <um-table-row><um-table-cell>license</um-table-cell><um-table-cell>MIT</um-table-cell></um-table-row>
        </um-table-body>
      </um-table>`
    ),
  )
}

/* ── Divider ──────────────────────────────────── */

function dividerPreview(c: HTMLElement) {
  const COLORS = ['default', 'primary', 'secondary', 'success', 'warning', 'danger'] as const

  c.innerHTML = showcase(
    section('Horizontal',
      `<div style="width:100%">
        <p style="margin:0 0 8px 0">Above the divider</p>
        <um-divider></um-divider>
        <p style="margin:8px 0 0 0">Below the divider</p>
      </div>`
    ),
    section('Vertical',
      `<div style="display:flex;align-items:center;height:40px;gap:12px">
        <span>Left</span>
        <um-divider orientation="vertical"></um-divider>
        <span>Center</span>
        <um-divider orientation="vertical"></um-divider>
        <span>Right</span>
      </div>`
    ),
    section('Colors',
      COLORS.map(color =>
        item(color, `<div style="width:180px"><um-divider color="${color}"></um-divider></div>`)
      ).join('')
    ),
  )
}

/* ── Skeleton ─────────────────────────────────── */

function skeletonPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Loading shapes', [
      item('line', '<um-skeleton style="width:200px;height:16px"></um-skeleton>'),
      item('circle', '<um-skeleton radius="full" style="width:48px;height:48px"></um-skeleton>'),
      item('rect', '<um-skeleton style="width:300px;height:100px"></um-skeleton>'),
    ].join('')),
    section('Radius', [
      item('none', '<um-skeleton radius="none" style="width:160px;height:24px"></um-skeleton>'),
      item('sm', '<um-skeleton radius="sm" style="width:160px;height:24px"></um-skeleton>'),
      item('md', '<um-skeleton radius="md" style="width:160px;height:24px"></um-skeleton>'),
      item('lg', '<um-skeleton radius="lg" style="width:160px;height:24px"></um-skeleton>'),
      item('full', '<um-skeleton radius="full" style="width:160px;height:24px"></um-skeleton>'),
    ].join('')),
    section('Card placeholder',
      `<div style="display:flex;flex-direction:column;gap:8px;width:260px">
        <um-skeleton style="width:100%;height:120px;border-radius:12px"></um-skeleton>
        <um-skeleton style="width:80%;height:16px"></um-skeleton>
        <um-skeleton style="width:60%;height:12px"></um-skeleton>
      </div>`
    ),
    section('Avatar + text row',
      `<div style="display:flex;align-items:center;gap:12px">
        <um-skeleton radius="full" style="width:40px;height:40px"></um-skeleton>
        <div style="display:flex;flex-direction:column;gap:6px">
          <um-skeleton style="width:140px;height:14px"></um-skeleton>
          <um-skeleton style="width:90px;height:10px"></um-skeleton>
        </div>
      </div>`
    ),
  )
}

/* ── Code ─────────────────────────────────────── */

function codePreview(c: HTMLElement) {
  const COLORS = ['default', 'primary', 'secondary', 'success', 'warning', 'danger'] as const

  c.innerHTML = showcase(
    section('Colors',
      COLORS.map(color =>
        item(color, `<um-code color="${color}">console.log("${color}")</um-code>`)
      ).join('')
    ),
    section('Sizes', [
      item('sm', '<um-code size="sm">npm run sm</um-code>'),
      item('md', '<um-code size="md">npm run md</um-code>'),
      item('lg', '<um-code size="lg">npm run lg</um-code>'),
    ].join('')),
    section('Inline usage',
      `<p style="margin:0">Run <um-code color="primary">pnpm install</um-code> to add dependencies, then <um-code color="success">pnpm dev</um-code> to start the server.</p>`
    ),
  )
}

/* ── Kbd ──────────────────────────────────────── */

function kbdPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Keyboard shortcuts', [
      item('Copy', '<um-kbd keys="command">C</um-kbd>'),
      item('Paste', '<um-kbd keys="command">V</um-kbd>'),
      item('Undo', '<um-kbd keys="command">Z</um-kbd>'),
      item('Search', '<um-kbd keys="command">K</um-kbd>'),
      item('Save as', '<um-kbd keys="command,shift">S</um-kbd>'),
      item('Close tab', '<um-kbd keys="command">W</um-kbd>'),
    ].join('')),
    section('Modifier combos', [
      item('Ctrl+Alt', '<um-kbd keys="ctrl,alt">Del</um-kbd>'),
      item('Command+Option', '<um-kbd keys="command,option">P</um-kbd>'),
      item('Shift+Enter', '<um-kbd keys="shift">Enter</um-kbd>'),
    ].join('')),
    section('Without modifier', [
      item('Enter', '<um-kbd>Enter</um-kbd>'),
      item('Esc', '<um-kbd>Esc</um-kbd>'),
      item('Tab', '<um-kbd>Tab</um-kbd>'),
    ].join('')),
    section('Sizes', [
      item('sm', '<um-kbd size="sm" keys="command">C</um-kbd>'),
      item('md', '<um-kbd size="md" keys="command">C</um-kbd>'),
      item('lg', '<um-kbd size="lg" keys="command">C</um-kbd>'),
    ].join('')),
  )
}

/* ── Snippet ──────────────────────────────────── */

function snippetPreview(c: HTMLElement) {
  const VARIANTS = ['solid', 'bordered', 'flat', 'shadow'] as const
  const COLORS = ['default', 'primary', 'secondary', 'success', 'warning', 'danger'] as const

  c.innerHTML = showcase(
    section('Default',
      `<um-snippet>pnpm add @umstack/web</um-snippet>`
    ),
    section('Variants', [
      ...VARIANTS.map(v =>
        item(v, `<um-snippet variant="${v}">${v} variant</um-snippet>`)
      ),
    ].join('')),
    section('Colors',
      COLORS.map(color =>
        item(color, `<um-snippet color="${color}">npm run ${color}</um-snippet>`)
      ).join('')
    ),
    section('Sizes', [
      item('sm', '<um-snippet size="sm">pnpm add tiny</um-snippet>'),
      item('md', '<um-snippet size="md">pnpm add medium</um-snippet>'),
      item('lg', '<um-snippet size="lg">pnpm add large</um-snippet>'),
    ].join('')),
  )
}

/* ── Image ────────────────────────────────────── */

function imagePreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('With src',
      `<um-image src="https://picsum.photos/300/200" alt="Sample image" width="300" height="200" radius="lg" shadow="md"></um-image>`
    ),
    section('Radius variants', [
      item('none', `<um-image src="https://picsum.photos/seed/1/200/120" alt="" width="200" height="120" radius="none"></um-image>`),
      item('md', `<um-image src="https://picsum.photos/seed/2/200/120" alt="" width="200" height="120" radius="md"></um-image>`),
      item('lg', `<um-image src="https://picsum.photos/seed/3/200/120" alt="" width="200" height="120" radius="lg"></um-image>`),
      item('full', `<um-image src="https://picsum.photos/seed/4/120/120" alt="" width="120" height="120" radius="full"></um-image>`),
    ].join('')),
    section('Shadow variants', [
      item('none', `<um-image src="https://picsum.photos/seed/s1/200/120" alt="" width="200" height="120" radius="md"></um-image>`),
      item('sm', `<um-image src="https://picsum.photos/seed/s2/200/120" alt="" width="200" height="120" radius="md" shadow="sm"></um-image>`),
      item('md', `<um-image src="https://picsum.photos/seed/s3/200/120" alt="" width="200" height="120" radius="md" shadow="md"></um-image>`),
      item('lg', `<um-image src="https://picsum.photos/seed/s4/200/120" alt="" width="200" height="120" radius="md" shadow="lg"></um-image>`),
    ].join('')),
    section('With fallback',
      `<um-image src="https://invalid-url.test/nothing.jpg" alt="Missing" fallback="No Image" width="300" height="200" radius="lg"></um-image>`
    ),
  )
}

/* ── Tabs ─────────────────────────────────────── */

function tabsPreview(c: HTMLElement) {
  const COLORS = ['default', 'primary', 'secondary', 'success', 'warning', 'danger'] as const

  c.innerHTML = showcase(
    section('Default',
      `<um-tabs default-selected-key="tab1" color="primary">
        <um-tab-list>
          <um-tab tab-id="tab1">Photos</um-tab>
          <um-tab tab-id="tab2">Music</um-tab>
          <um-tab tab-id="tab3">Videos</um-tab>
        </um-tab-list>
        <um-tab-panel tab-id="tab1">Photos content goes here.</um-tab-panel>
        <um-tab-panel tab-id="tab2" hidden>Music content goes here.</um-tab-panel>
        <um-tab-panel tab-id="tab3" hidden>Videos content goes here.</um-tab-panel>
      </um-tabs>`
    ),
    section('Variants', [
      item('solid', `<um-tabs variant="solid" color="primary" default-selected-key="a">
        <um-tab-list><um-tab tab-id="a">One</um-tab><um-tab tab-id="b">Two</um-tab></um-tab-list>
      </um-tabs>`),
      item('bordered', `<um-tabs variant="bordered" color="primary" default-selected-key="a">
        <um-tab-list><um-tab tab-id="a">One</um-tab><um-tab tab-id="b">Two</um-tab></um-tab-list>
      </um-tabs>`),
      item('light', `<um-tabs variant="light" color="primary" default-selected-key="a">
        <um-tab-list><um-tab tab-id="a">One</um-tab><um-tab tab-id="b">Two</um-tab></um-tab-list>
      </um-tabs>`),
      item('underlined', `<um-tabs variant="underlined" color="primary" default-selected-key="a">
        <um-tab-list><um-tab tab-id="a">One</um-tab><um-tab tab-id="b">Two</um-tab></um-tab-list>
      </um-tabs>`),
    ].join('')),
    section('Colors',
      COLORS.map(color =>
        item(color, `<um-tabs color="${color}" default-selected-key="a">
          <um-tab-list><um-tab tab-id="a">${color}</um-tab><um-tab tab-id="b">Tab</um-tab></um-tab-list>
        </um-tabs>`)
      ).join('')
    ),
    section('Sizes', [
      item('sm', `<um-tabs size="sm" color="primary" default-selected-key="a">
        <um-tab-list><um-tab tab-id="a">Small</um-tab><um-tab tab-id="b">Tab</um-tab></um-tab-list>
      </um-tabs>`),
      item('md', `<um-tabs size="md" color="primary" default-selected-key="a">
        <um-tab-list><um-tab tab-id="a">Medium</um-tab><um-tab tab-id="b">Tab</um-tab></um-tab-list>
      </um-tabs>`),
      item('lg', `<um-tabs size="lg" color="primary" default-selected-key="a">
        <um-tab-list><um-tab tab-id="a">Large</um-tab><um-tab tab-id="b">Tab</um-tab></um-tab-list>
      </um-tabs>`),
    ].join('')),
    section('Full width',
      `<um-tabs color="primary" full-width default-selected-key="a">
        <um-tab-list>
          <um-tab tab-id="a">Account</um-tab>
          <um-tab tab-id="b">Billing</um-tab>
          <um-tab tab-id="c">Team</um-tab>
        </um-tab-list>
      </um-tabs>`
    ),
    section('Manual activation',
      `<p>Use arrow keys to move focus, then Enter or Space to show a panel.</p>
      <um-tabs keyboard-activation="manual" color="primary" default-selected-key="manual-overview">
        <um-tab-list aria-label="Manual activation example">
          <um-tab tab-id="manual-overview">Overview</um-tab>
          <um-tab tab-id="manual-settings">Settings</um-tab>
        </um-tab-list>
        <um-tab-panel tab-id="manual-overview">Overview remains visible while you move focus.</um-tab-panel>
        <um-tab-panel tab-id="manual-settings"><label>Saved draft <input value="This draft survives switching tabs"></label></um-tab-panel>
      </um-tabs>`
    ),
    section('Right-to-left navigation',
      `<div dir="rtl"><um-tabs color="secondary" default-selected-key="rtl-first">
        <um-tab-list aria-label="Right-to-left example">
          <um-tab tab-id="rtl-first">First</um-tab>
          <um-tab tab-id="rtl-disabled" disabled>Unavailable</um-tab>
          <um-tab tab-id="rtl-last">Last</um-tab>
        </um-tab-list>
        <um-tab-panel tab-id="rtl-first">Horizontal arrows follow the writing direction and skip disabled tabs.</um-tab-panel>
        <um-tab-panel tab-id="rtl-last">Home and End move to the first and last available tabs.</um-tab-panel>
      </um-tabs></div>`
    ),
    section('Disabled tab',
      `<um-tabs color="primary" default-selected-key="a">
        <um-tab-list>
          <um-tab tab-id="a">Active</um-tab>
          <um-tab tab-id="b" disabled>Disabled</um-tab>
          <um-tab tab-id="c">Other</um-tab>
        </um-tab-list>
      </um-tabs>`
    ),
  )
}

/* ── Accordion ────────────────────────────────── */

function accordionPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Default',
      `<um-accordion>
        <um-accordion-item title="What is umstack?">A multi-framework component library with shared CSS.</um-accordion-item>
        <um-accordion-item title="How do I install it?">Use pnpm add @umstack/web to install.</um-accordion-item>
        <um-accordion-item title="Is it free?">Yes, it is open source and free to use.</um-accordion-item>
      </um-accordion>`
    ),
    section('Variants', [
      item('light', `<um-accordion variant="light">
        <um-accordion-item title="Light variant">Default lightweight style with minimal chrome.</um-accordion-item>
        <um-accordion-item title="Second section">More content to expand.</um-accordion-item>
      </um-accordion>`),
      item('bordered', `<um-accordion variant="bordered">
        <um-accordion-item title="Bordered variant">Content inside a bordered accordion.</um-accordion-item>
        <um-accordion-item title="Second section">More content to expand.</um-accordion-item>
      </um-accordion>`),
      item('splitted', `<um-accordion variant="splitted">
        <um-accordion-item title="Splitted variant">Content inside a splitted accordion.</um-accordion-item>
        <um-accordion-item title="Second section">More content to expand.</um-accordion-item>
      </um-accordion>`),
      item('shadow', `<um-accordion variant="shadow">
        <um-accordion-item title="Shadow variant">Soft shadowed container.</um-accordion-item>
        <um-accordion-item title="Second section">More content to expand.</um-accordion-item>
      </um-accordion>`),
    ].join('')),
    section('Multiple selection',
      `<um-accordion selection-mode="multiple">
        <um-accordion-item title="One">Open many at once.</um-accordion-item>
        <um-accordion-item title="Two">Another section.</um-accordion-item>
        <um-accordion-item title="Three">Yet another.</um-accordion-item>
      </um-accordion>`
    ),
    section('Initial expansion and disabled keys',
      `<um-accordion selection-mode="multiple" default-selected-keys='["getting-started"]' disabled-keys='["unavailable"]'>
        <um-accordion-item item-key="getting-started" title="Getting started">This section starts expanded.</um-accordion-item>
        <um-accordion-item item-key="customization" title="Customization">Open several sections at once.</um-accordion-item>
        <um-accordion-item item-key="unavailable" title="Unavailable">Disabled by the group.</um-accordion-item>
      </um-accordion>`
    ),
    section('Controlled expansion',
      `<div><label><input type="checkbox" data-accept-expansion checked> Accept expansion changes</label>
      <um-accordion data-controlled-accordion selection-mode="single" selected-keys='["overview"]' disallow-empty-selection>
        <um-accordion-item item-key="overview" title="Overview">One section remains open.</um-accordion-item>
        <um-accordion-item item-key="details" title="Details">The owner decides whether to accept each request.</um-accordion-item>
      </um-accordion>
      <output data-expansion-output aria-live="polite">Expanded: overview</output></div>`
    ),
    section('Disabled item',
      `<um-accordion>
        <um-accordion-item title="Enabled">You can open this one.</um-accordion-item>
        <um-accordion-item title="Disabled" disabled>You cannot open this one.</um-accordion-item>
      </um-accordion>`
    ),
    section('Long content',
      `<um-accordion variant="bordered">
        <um-accordion-item title="How can I prepare a course for the next semester?">
          <p>Start with the course outline and add the topics you want students to explore.</p>
          <p>Keep reading materials, assignments, and discussion prompts together so the group can find everything in one place.</p>
          <label>Planning notes <textarea rows="3" placeholder="Add your ideas"></textarea></label>
        </um-accordion-item>
      </um-accordion>`
    ),
    section('Motion disabled',
      `<um-accordion variant="bordered" disable-animation>
        <um-accordion-item title="Where can I find my saved courses?">
          Your saved courses remain available in your course library.
        </um-accordion-item>
      </um-accordion>`
    ),
  )
  const accordion = c.querySelector<UmAccordion>('[data-controlled-accordion]')!
  const accept = c.querySelector<HTMLInputElement>('[data-accept-expansion]')!
  const output = c.querySelector<HTMLOutputElement>('[data-expansion-output]')!
  const listeners = new AbortController()
  accordion.addEventListener('selection-change', event => {
    if (event.target !== accordion) return
    const { keys } = (event as CustomEvent<{ keys: string[] }>).detail
    if (accept.checked) accordion.selectedKeys = keys
    output.textContent = accept.checked ? `Expanded: ${keys.join(', ')}` : `Request declined: ${keys.join(', ')}`
  }, { signal: listeners.signal })
  return () => listeners.abort()
}

/* ── Breadcrumbs ──────────────────────────────── */

function breadcrumbPreview(c: HTMLElement) {
  const COLORS = ['foreground', 'primary', 'secondary', 'success', 'warning', 'danger'] as const

  c.innerHTML = showcase(
    section('Default',
      `<um-breadcrumbs>
        <um-breadcrumb-item href="#">Home</um-breadcrumb-item>
        <um-breadcrumb-item href="#">Components</um-breadcrumb-item>
        <um-breadcrumb-item current>Breadcrumbs</um-breadcrumb-item>
      </um-breadcrumbs>`
    ),
    section('Sizes', [
      item('sm', `<um-breadcrumbs size="sm">
        <um-breadcrumb-item href="#">Root</um-breadcrumb-item>
        <um-breadcrumb-item current>Leaf</um-breadcrumb-item>
      </um-breadcrumbs>`),
      item('md', `<um-breadcrumbs size="md">
        <um-breadcrumb-item href="#">Root</um-breadcrumb-item>
        <um-breadcrumb-item current>Leaf</um-breadcrumb-item>
      </um-breadcrumbs>`),
      item('lg', `<um-breadcrumbs size="lg">
        <um-breadcrumb-item href="#">Root</um-breadcrumb-item>
        <um-breadcrumb-item current>Leaf</um-breadcrumb-item>
      </um-breadcrumbs>`),
    ].join('')),
    section('Colors',
      COLORS.map(color =>
        item(color, `<um-breadcrumbs color="${color}">
          <um-breadcrumb-item href="#">Root</um-breadcrumb-item>
          <um-breadcrumb-item current>${color}</um-breadcrumb-item>
        </um-breadcrumbs>`)
      ).join('')
    ),
    section('Custom separator',
      `<um-breadcrumbs>
        <um-breadcrumb-item href="#" separator="›">Home</um-breadcrumb-item>
        <um-breadcrumb-item href="#" separator="›">Docs</um-breadcrumb-item>
        <um-breadcrumb-item current>Guide</um-breadcrumb-item>
      </um-breadcrumbs>`
    ),
    section('Underline variants', [
      item('none', `<um-breadcrumbs underline="none">
        <um-breadcrumb-item href="#">Root</um-breadcrumb-item>
        <um-breadcrumb-item current>None</um-breadcrumb-item>
      </um-breadcrumbs>`),
      item('hover', `<um-breadcrumbs underline="hover">
        <um-breadcrumb-item href="#">Root</um-breadcrumb-item>
        <um-breadcrumb-item current>Hover</um-breadcrumb-item>
      </um-breadcrumbs>`),
      item('always', `<um-breadcrumbs underline="always">
        <um-breadcrumb-item href="#">Root</um-breadcrumb-item>
        <um-breadcrumb-item current>Always</um-breadcrumb-item>
      </um-breadcrumbs>`),
      item('active', `<um-breadcrumbs underline="active">
        <um-breadcrumb-item href="#">Root</um-breadcrumb-item>
        <um-breadcrumb-item current>Active</um-breadcrumb-item>
      </um-breadcrumbs>`),
    ].join('')),
    section('Disabled item',
      `<um-breadcrumbs>
        <um-breadcrumb-item href="#">Home</um-breadcrumb-item>
        <um-breadcrumb-item disabled>Locked</um-breadcrumb-item>
        <um-breadcrumb-item current>Here</um-breadcrumb-item>
      </um-breadcrumbs>`
    ),
  )
}

/* ── Navbar ───────────────────────────────────── */

function navbarPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Default',
      `<um-navbar bordered>
        <um-navbar-brand>umstack</um-navbar-brand>
        <um-navbar-content justify="center">
          <um-navbar-item active>Home</um-navbar-item>
          <um-navbar-item>Docs</um-navbar-item>
          <um-navbar-item>About</um-navbar-item>
        </um-navbar-content>
        <um-navbar-content justify="end">
          <um-navbar-item><um-button variant="flat" color="primary" size="sm">Login</um-button></um-navbar-item>
        </um-navbar-content>
      </um-navbar>`
    ),
    section('Without border',
      `<um-navbar>
        <um-navbar-brand>acme</um-navbar-brand>
        <um-navbar-content justify="center">
          <um-navbar-item active>Home</um-navbar-item>
          <um-navbar-item>Pricing</um-navbar-item>
          <um-navbar-item>FAQ</um-navbar-item>
        </um-navbar-content>
        <um-navbar-content justify="end">
          <um-navbar-item><um-button variant="solid" color="primary" size="sm">Sign up</um-button></um-navbar-item>
        </um-navbar-content>
      </um-navbar>`
    ),
    section('With toggle (mobile)',
      `<um-navbar bordered>
        <um-navbar-content>
          <um-navbar-toggle></um-navbar-toggle>
          <um-navbar-brand>umstack</um-navbar-brand>
        </um-navbar-content>
        <um-navbar-content justify="end">
          <um-navbar-item><um-button variant="flat" size="sm">Sign in</um-button></um-navbar-item>
        </um-navbar-content>
      </um-navbar>`
    ),
    section('Blurred',
      `<um-navbar bordered blurred>
        <um-navbar-brand>blurred</um-navbar-brand>
        <um-navbar-content justify="end">
          <um-navbar-item><um-button variant="flat" color="primary" size="sm">Upgrade</um-button></um-navbar-item>
        </um-navbar-content>
      </um-navbar>`
    ),
    section('Max width (md)',
      `<um-navbar bordered max-width="md">
        <um-navbar-brand>centered</um-navbar-brand>
        <um-navbar-content justify="end">
          <um-navbar-item>Docs</um-navbar-item>
        </um-navbar-content>
      </um-navbar>`
    ),
  )
}

/* ── Link ─────────────────────────────────────── */

function linkPreview(c: HTMLElement) {
  const COLORS = ['primary', 'secondary', 'success', 'warning', 'danger', 'foreground'] as const

  c.innerHTML = showcase(
    section('Colors',
      COLORS.map(color =>
        item(color, `<um-link color="${color}" href="#">${color} link</um-link>`)
      ).join('')
    ),
    section('Sizes', [
      item('sm', '<um-link size="sm" href="#" color="primary">Small link</um-link>'),
      item('md', '<um-link size="md" href="#" color="primary">Medium link</um-link>'),
      item('lg', '<um-link size="lg" href="#" color="primary">Large link</um-link>'),
    ].join('')),
    section('Underline variants', [
      item('none', '<um-link underline="none" href="#" color="primary">No underline</um-link>'),
      item('hover', '<um-link underline="hover" href="#" color="primary">Underline on hover</um-link>'),
      item('always', '<um-link underline="always" href="#" color="primary">Always underlined</um-link>'),
      item('active', '<um-link underline="active" href="#" color="primary">Active underline</um-link>'),
    ].join('')),
    section('External',
      item('external', '<um-link href="https://anthropic.com" color="primary" external show-anchor-icon>External link</um-link>')
    ),
    section('Block',
      item('block', '<um-link href="#" color="primary" block>Block-level link</um-link>')
    ),
    section('Disabled',
      item('disabled', '<um-link href="#" color="primary" disabled>Disabled link</um-link>')
    ),
  )
  return appendRemixNavigation(c, 'link')
}

/* ── Alert ────────────────────────────────────── */

function alertPreview(c: HTMLElement) {
  const COLORS = ['default', 'primary', 'secondary', 'success', 'warning', 'danger'] as const

  c.innerHTML = showcase(
    section('Colors',
      COLORS.map(color =>
        `<um-alert color="${color}" title="${color.charAt(0).toUpperCase() + color.slice(1)} alert">This is a ${color} alert description.</um-alert>`
      ).join('')
    ),
    section('Variants', [
      item('solid', '<um-alert variant="solid" color="primary" title="Solid">Solid variant alert.</um-alert>'),
      item('bordered', '<um-alert variant="bordered" color="primary" title="Bordered">Bordered variant alert.</um-alert>'),
      item('flat', '<um-alert variant="flat" color="primary" title="Flat">Flat variant alert.</um-alert>'),
      item('faded', '<um-alert variant="faded" color="primary" title="Faded">Faded variant alert.</um-alert>'),
    ].join('')),
    section('Radius', [
      item('none', '<um-alert radius="none" color="primary" title="Sharp">Radius none.</um-alert>'),
      item('sm', '<um-alert radius="sm" color="primary" title="Small">Radius small.</um-alert>'),
      item('md', '<um-alert radius="md" color="primary" title="Medium">Radius medium.</um-alert>'),
      item('lg', '<um-alert radius="lg" color="primary" title="Large">Radius large.</um-alert>'),
    ].join('')),
    section('Dismissible',
      '<um-alert color="warning" title="Heads up!" dismissible>You can dismiss this alert by clicking the close button.</um-alert>'
    ),
    section('Without title',
      '<um-alert color="primary">A short alert without a heading.</um-alert>'
    ),
  )
}

/* ── Spinner ──────────────────────────────────── */

function spinnerPreview(c: HTMLElement) {
  const COLORS = ['default', 'primary', 'secondary', 'success', 'warning', 'danger'] as const

  c.innerHTML = showcase(
    section('Variants', [
      item('default', '<um-spinner color="primary"></um-spinner>'),
      item('wave', '<um-spinner variant="wave" color="primary"></um-spinner>'),
      item('dots', '<um-spinner variant="dots" color="primary"></um-spinner>'),
    ].join('')),
    section('Colors',
      COLORS.map(color =>
        item(color, `<um-spinner color="${color}"></um-spinner>`)
      ).join('')
    ),
    section('Sizes', [
      item('sm', '<um-spinner color="primary" size="sm"></um-spinner>'),
      item('md', '<um-spinner color="primary" size="md"></um-spinner>'),
      item('lg', '<um-spinner color="primary" size="lg"></um-spinner>'),
    ].join('')),
  )
}

/* ── Progress ─────────────────────────────────── */

function progressPreview(c: HTMLElement) {
  const COLORS = ['default', 'primary', 'secondary', 'success', 'warning', 'danger'] as const

  c.innerHTML = showcase(
    section('Values', [
      item('25%', '<um-progress value="25" color="primary" label="Loading" show-value-label></um-progress>'),
      item('50%', '<um-progress value="50" color="primary" label="Halfway" show-value-label></um-progress>'),
      item('75%', '<um-progress value="75" color="primary" label="Almost" show-value-label></um-progress>'),
    ].join('')),
    section('Colors',
      COLORS.map(color =>
        item(color, `<um-progress value="60" color="${color}"></um-progress>`)
      ).join('')
    ),
    section('Sizes', [
      item('sm', '<um-progress value="60" color="primary" size="sm"></um-progress>'),
      item('md', '<um-progress value="60" color="primary" size="md"></um-progress>'),
      item('lg', '<um-progress value="60" color="primary" size="lg"></um-progress>'),
    ].join('')),
    section('Striped',
      item('striped', '<um-progress value="70" color="primary" striped label="Striped" show-value-label></um-progress>')
    ),
    section('Indeterminate',
      item('indeterminate', '<um-progress indeterminate color="primary" label="Loading..."></um-progress>')
    ),
    section('Custom value label',
      item('custom', '<um-progress value="42" color="primary" label="Downloading" value-label="42 / 100 MB" show-value-label></um-progress>')
    ),
  )
}

/* ── ProgressCircle ───────────────────────────── */

function progressCirclePreview(c: HTMLElement) {
  const COLORS = ['default', 'primary', 'secondary', 'success', 'warning', 'danger'] as const

  c.innerHTML = showcase(
    section('Values', [
      item('25%', '<um-progress-circle value="25" color="primary">25%</um-progress-circle>'),
      item('50%', '<um-progress-circle value="50" color="primary">50%</um-progress-circle>'),
      item('75%', '<um-progress-circle value="75" color="primary">75%</um-progress-circle>'),
    ].join('')),
    section('Colors',
      COLORS.map(color =>
        item(color, `<um-progress-circle value="70" color="${color}"></um-progress-circle>`)
      ).join('')
    ),
    section('Sizes', [
      item('sm', '<um-progress-circle value="60" color="primary" size="sm"></um-progress-circle>'),
      item('md', '<um-progress-circle value="60" color="primary" size="md"></um-progress-circle>'),
      item('lg', '<um-progress-circle value="60" color="primary" size="lg"></um-progress-circle>'),
    ].join('')),
  )
}

/* ── Modal ────────────────────────────────────── */

function modalPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Remix lifecycle', '<div id="remix-modal-demo"></div>'),
    section('Open modals', [
      `<button class="showcase__trigger" data-modal="modal-default">Default (md)</button>`,
      `<button class="showcase__trigger" data-modal="modal-blur">Blur backdrop</button>`,
      `<button class="showcase__trigger" data-modal="modal-lg">Large (lg)</button>`,
      `<button class="showcase__trigger" data-modal="modal-full">Fullscreen</button>`,
    ].join('')),
    `<um-modal id="modal-default" size="md" backdrop="opaque">
      <um-modal-header>Default Modal</um-modal-header>
      <um-modal-body><p>This is a standard modal with an opaque backdrop. Press Escape or click the backdrop to close.</p></um-modal-body>
      <um-modal-footer>
        <um-button variant="light" color="default" size="sm" class="modal-close-action">Cancel</um-button>
        <um-button variant="solid" color="primary" size="sm" class="modal-close-action">Confirm</um-button>
      </um-modal-footer>
    </um-modal>`,
    `<um-modal id="modal-blur" size="md" backdrop="blur">
      <um-modal-header>Blur Backdrop</um-modal-header>
      <um-modal-body><p>This modal uses a blur backdrop with reduced opacity overlay and a backdrop-filter blur effect.</p></um-modal-body>
      <um-modal-footer>
        <um-button variant="solid" color="primary" size="sm" class="modal-close-action">Got it</um-button>
      </um-modal-footer>
    </um-modal>`,
    `<um-modal id="modal-lg" size="lg" backdrop="opaque">
      <um-modal-header>Large Modal</um-modal-header>
      <um-modal-body><p>This modal uses the large (lg) size preset. Useful for forms and detailed content.</p></um-modal-body>
      <um-modal-footer>
        <um-button variant="solid" color="primary" size="sm" class="modal-close-action">Close</um-button>
      </um-modal-footer>
    </um-modal>`,
    `<um-modal id="modal-full" size="full" backdrop="opaque">
      <um-modal-header>Fullscreen Modal</um-modal-header>
      <um-modal-body><p>This modal covers the entire viewport. Ideal for immersive content or mobile experiences.</p></um-modal-body>
      <um-modal-footer>
        <um-button variant="solid" color="primary" size="sm" class="modal-close-action">Close</um-button>
      </um-modal-footer>
    </um-modal>`,
  )

  // Wire up trigger buttons to open modals
  c.querySelectorAll<HTMLButtonElement>('[data-modal]').forEach(btn => {
    btn.addEventListener('click', () => {
      const modalId = btn.dataset.modal!
      const modal = c.querySelector<HTMLElement>(`#${modalId}`)
      if (modal) modal.setAttribute('open', '')
    })
  })

  // Wire up close buttons inside modals
  c.querySelectorAll<HTMLElement>('.modal-close-action').forEach(btn => {
    btn.addEventListener('click', () => {
      const modal = btn.closest('um-modal')
      if (modal) modal.removeAttribute('open')
    })
  })

  // Listen for backdrop/escape close events
  c.querySelectorAll('um-modal').forEach(modal => {
    modal.addEventListener('um-open-change', ((e: CustomEvent) => {
      if (!e.detail.open) modal.removeAttribute('open')
    }) as EventListener)
  })
  return mountRemixDialog(c.querySelector('#remix-modal-demo')!, 'modal')
}

/* ── Drawer ───────────────────────────────────── */

function drawerPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Remix lifecycle', '<div id="remix-drawer-demo"></div>'),
    section('Open drawers', [
      `<button class="showcase__trigger" data-drawer="drawer-right">Right drawer</button>`,
      `<button class="showcase__trigger" data-drawer="drawer-left">Left drawer</button>`,
    ].join('')),
    `<um-drawer id="drawer-right" placement="right" size="md">
      <um-drawer-header>Right Drawer</um-drawer-header>
      <um-drawer-body><p>This drawer slides in from the right.</p></um-drawer-body>
      <um-drawer-footer>
        <um-button variant="solid" color="primary" size="sm" class="drawer-close-action">Close</um-button>
      </um-drawer-footer>
    </um-drawer>`,
    `<um-drawer id="drawer-left" placement="left" size="md">
      <um-drawer-header>Left Drawer</um-drawer-header>
      <um-drawer-body><p>This drawer slides in from the left.</p></um-drawer-body>
      <um-drawer-footer>
        <um-button variant="solid" color="primary" size="sm" class="drawer-close-action">Close</um-button>
      </um-drawer-footer>
    </um-drawer>`,
  )

  c.querySelectorAll<HTMLButtonElement>('[data-drawer]').forEach(btn => {
    btn.addEventListener('click', () => {
      const drawerId = btn.dataset.drawer!
      const drawer = c.querySelector<HTMLElement>(`#${drawerId}`)
      if (drawer) drawer.setAttribute('open', '')
    })
  })

  c.querySelectorAll<HTMLElement>('.drawer-close-action').forEach(btn => {
    btn.addEventListener('click', () => {
      const drawer = btn.closest('um-drawer')
      if (drawer) drawer.removeAttribute('open')
    })
  })

  c.querySelectorAll('um-drawer').forEach(drawer => {
    drawer.addEventListener('um-open-change', ((e: CustomEvent) => {
      if (!e.detail.open) drawer.removeAttribute('open')
    }) as EventListener)
  })
  return mountRemixDialog(c.querySelector('#remix-drawer-demo')!, 'drawer')
}

function alertDialogPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Confirmation', `<button type="button" id="web-alert-open" class="showcase__trigger">Delete draft</button>
      <um-alert-dialog id="web-alert" initial-focus="#web-alert-cancel">
        <um-alert-dialog-heading>Delete this draft?</um-alert-dialog-heading>
        <um-alert-dialog-body>This example requires an explicit choice.</um-alert-dialog-body>
        <um-alert-dialog-footer><button id="web-alert-cancel" type="button" data-dialog-close="cancel">Cancel</button><button type="button" data-dialog-close="delete">Delete</button></um-alert-dialog-footer>
      </um-alert-dialog>
      <output id="web-alert-result" aria-live="polite"></output>`),
    section('Remix lifecycle', '<div id="remix-alert-demo"></div>'),
  )
  const dialog = c.querySelector('#web-alert')!
  c.querySelector('#web-alert-open')!.addEventListener('click', () => dialog.setAttribute('open', ''))
  dialog.addEventListener('um-close', event => {
    c.querySelector('#web-alert-result')!.textContent = (event as CustomEvent).detail.returnValue === 'delete' ? 'Draft deleted' : 'Draft kept'
  })
  return mountRemixDialog(c.querySelector('#remix-alert-demo')!, 'alert-dialog')
}

/* ── Popover ──────────────────────────────────── */

function popoverPreview(c: HTMLElement) {
  const PLACEMENTS = ['top', 'bottom', 'left', 'right'] as const

  c.innerHTML = showcase(
    section('Placements',
      PLACEMENTS.map(p =>
        item(p, `<um-popover placement="${p}">
          <um-button variant="flat" size="sm">${p}</um-button>
          <div style="padding:12px;max-width:200px"><p style="margin:0">Popover placed on the <b>${p}</b>.</p></div>
        </um-popover>`)
      ).join('')
    ),
    section('With arrow',
      item('arrow', `<um-popover placement="top" show-arrow>
        <um-button variant="flat" size="sm">With arrow</um-button>
        <div style="padding:12px;max-width:200px"><p style="margin:0">Popover with an arrow pointing to the trigger.</p></div>
      </um-popover>`)
    ),
    section('Rich content',
      `<um-popover placement="bottom">
        <um-button variant="solid" color="primary" size="sm">Settings</um-button>
        <div style="padding:16px;max-width:240px;display:flex;flex-direction:column;gap:8px">
          <strong>Profile</strong>
          <p style="margin:0;color:var(--um-default-600)">Manage your account preferences.</p>
          <um-button variant="flat" color="primary" size="sm">Open</um-button>
        </div>
      </um-popover>`
    ),
  )
}

/* ── Tooltip ──────────────────────────────────── */

function tooltipPreview(c: HTMLElement) {
  const COLORS = ['default', 'primary', 'secondary', 'success', 'warning', 'danger'] as const

  c.innerHTML = showcase(
    section('Default',
      `<um-tooltip content="This is a tooltip">
        <um-button variant="flat" color="primary">Hover me</um-button>
      </um-tooltip>`
    ),
    section('Placements', [
      item('top', `<um-tooltip content="Top tooltip" placement="top">
        <um-button variant="flat" size="sm">Top</um-button>
      </um-tooltip>`),
      item('bottom', `<um-tooltip content="Bottom tooltip" placement="bottom">
        <um-button variant="flat" size="sm">Bottom</um-button>
      </um-tooltip>`),
      item('left', `<um-tooltip content="Left tooltip" placement="left">
        <um-button variant="flat" size="sm">Left</um-button>
      </um-tooltip>`),
      item('right', `<um-tooltip content="Right tooltip" placement="right">
        <um-button variant="flat" size="sm">Right</um-button>
      </um-tooltip>`),
    ].join('')),
    section('Colors',
      COLORS.map(color =>
        item(color, `<um-tooltip content="${color} tooltip" color="${color}">
          <um-button variant="flat" size="sm">${color}</um-button>
        </um-tooltip>`)
      ).join('')
    ),
    section('With arrow', [
      item('arrow', `<um-tooltip content="With an arrow" show-arrow>
        <um-button variant="flat" size="sm">arrow</um-button>
      </um-tooltip>`),
    ].join('')),
    section('Delay',
      item('500ms', `<um-tooltip content="Appears after 500ms" delay="500">
        <um-button variant="flat" size="sm">Slow</um-button>
      </um-tooltip>`)
    ),
    section('Disabled',
      item('disabled', `<um-tooltip content="You won't see me" is-disabled>
        <um-button variant="flat" size="sm">No tooltip</um-button>
      </um-tooltip>`)
    ),
  )
}

/* ── Dropdown ─────────────────────────────────── */

function dropdownPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Default',
      `<um-dropdown>
        Menu
        <um-dropdown-item>New file</um-dropdown-item>
        <um-dropdown-item>Copy link</um-dropdown-item>
        <um-dropdown-item>Edit</um-dropdown-item>
        <um-dropdown-item danger>Delete</um-dropdown-item>
      </um-dropdown>`
    ),
    section('Placements', [
      item('bottom', `<um-dropdown placement="bottom">
        Bottom
        <um-dropdown-item>Item 1</um-dropdown-item>
        <um-dropdown-item>Item 2</um-dropdown-item>
      </um-dropdown>`),
      item('top', `<um-dropdown placement="top">
        Top
        <um-dropdown-item>Item 1</um-dropdown-item>
        <um-dropdown-item>Item 2</um-dropdown-item>
      </um-dropdown>`),
      item('right', `<um-dropdown placement="right">
        Right
        <um-dropdown-item>Item 1</um-dropdown-item>
        <um-dropdown-item>Item 2</um-dropdown-item>
      </um-dropdown>`),
    ].join('')),
    section('With disabled items',
      `<um-dropdown>
        Actions
        <um-dropdown-item>Enabled</um-dropdown-item>
        <um-dropdown-item disabled>Disabled</um-dropdown-item>
        <um-dropdown-item>Another enabled</um-dropdown-item>
        <um-dropdown-item danger>Delete</um-dropdown-item>
      </um-dropdown>`
    ),
  )
}

/* ── Toggle (alias to toggle-button) ──────────── */

function togglePreview(c: HTMLElement) {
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

function buttonGroupPreview(c: HTMLElement) {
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

/* ── Autocomplete ────────────────────────────── */

const autocompleteFoods = [
  { value: 'apple', label: 'Apple', section: 'Fruit' },
  { value: 'banana', label: 'Banana', section: 'Fruit', disabled: true },
  { value: 'cafe', label: 'Café', section: 'Drinks', description: 'Freshly brewed' },
  { value: 'tea', label: 'Tea', section: 'Drinks' },
]
const autocompleteCities = [
  { value: 'kyiv', label: 'Kyiv', section: 'Ukraine' },
  { value: 'lviv', label: 'Lviv', section: 'Ukraine' },
  { value: 'kharkiv', label: 'Kharkiv', section: 'Ukraine', disabled: true },
  { value: 'paris', label: 'Paris', section: 'Europe' },
  { value: 'quebec', label: 'Québec', section: 'Canada' },
]

function bindAutocompleteSearch(node: HTMLElement, options: typeof autocompleteCities) {
  let request = 0
  node.addEventListener('um-input-change', event => {
    const query = (event as CustomEvent<{ value: string }>).detail.value
    const current = ++request
    node.setAttribute('loading', '')
    setTimeout(() => {
      if (!node.isConnected || current !== request) return
      ;(node as HTMLElement & { items: typeof options }).items = options.filter(item => item.label.toLocaleLowerCase().includes(query.toLocaleLowerCase()))
      node.removeAttribute('loading')
    }, 180)
  })
}

function autocompletePreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Selection and form', `<um-form><um-autocomplete label="Favorite food" name="food" required clearable description="Choose a suggestion to save its value"></um-autocomplete>
      <um-button type="submit">Save food</um-button><um-button type="reset">Reset food</um-button></um-form><output aria-live="polite">No submission</output>`),
    section('Async filtering', '<um-autocomplete label="Search cities" filter="false" placeholder="Type a city" clearable></um-autocomplete>'),
    section('Custom content', '<um-autocomplete label="Custom food" clearable><span slot="selector-icon" aria-hidden="true">↓</span></um-autocomplete>'),
    section('Large collection', '<um-autocomplete label="Numbered items" virtualized item-height="40" max-listbox-height="200"></um-autocomplete><output aria-live="polite">No selection</output>'),
    section('States', '<um-autocomplete label="Readonly food" default-value="apple" read-only clearable></um-autocomplete><um-autocomplete label="Disabled food" disabled default-value="cafe"></um-autocomplete>'),
    section('Web auto-save', '<div id="autocomplete-auto-save"><um-form><um-autocomplete label="Auto-save city" name="city" required clearable></um-autocomplete><um-button type="reset">Reset auto-save</um-button></um-form><output aria-live="polite">No submission</output></div>'),
    section('Remix auto-save', '<div id="remix-autocomplete-demo"></div>'),
  )
  const fields = [...c.querySelectorAll<HTMLElement & { items: typeof autocompleteFoods; renderItem?: (item: typeof autocompleteFoods[number]) => Node }>('um-autocomplete')]
  for (const field of fields) field.items = autocompleteFoods
  fields[1]!.items = []
  bindAutocompleteSearch(fields[1]!, autocompleteCities)
  fields[2]!.renderItem = item => { const strong = document.createElement('strong'); strong.textContent = item.label; return strong }
  fields[3]!.items = Array.from({ length: 1000 }, (_, index) => ({ value: `item-${index}`, label: `Item ${index}`, section: index < 500 ? 'First half' : 'Second half' }))
  fields[3]!.addEventListener('um-selection-change', event => {
    c.querySelectorAll('output')[1]!.textContent = `Selected: ${(event as CustomEvent<{ value: string }>).detail.value}`
  })
  c.querySelector('um-form')!.addEventListener('um-submit', event => {
    event.preventDefault()
    c.querySelector('output')!.textContent = `Saved: ${(event as CustomEvent<{ data: FormData }>).detail.data.get('food')}`
  })
  return bindAutocompleteAutoSave(c, false)
}

function multiAutocompletePreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Selection and form', `<um-form><um-multi-autocomplete label="Destinations" name="destinations" default-value='["kyiv"]' required clearable></um-multi-autocomplete>
      <um-button type="submit">Save destinations</um-button><um-button type="reset">Reset destinations</um-button></um-form><output aria-live="polite">No submission</output>`),
    section('Async filtering', `<um-multi-autocomplete label="Search destinations" default-value='["kyiv"]' filter="false" clearable></um-multi-autocomplete>`),
    section('Locked selections', `<um-multi-autocomplete label="Fixed destinations" default-value='["kharkiv","lviv"]' clearable></um-multi-autocomplete>`),
    section('Readonly and disabled', `<um-multi-autocomplete label="Readonly destinations" default-value='["kyiv","lviv"]' read-only clearable></um-multi-autocomplete><um-multi-autocomplete label="Disabled destinations" default-value='["paris"]' disabled></um-multi-autocomplete>`),
    section('Web auto-save', `<div id="autocomplete-auto-save"><um-form><um-multi-autocomplete label="Auto-save destinations" name="destinations" default-value='["kyiv"]' required clearable></um-multi-autocomplete><um-button type="reset">Reset auto-save</um-button></um-form><output aria-live="polite">No submission</output></div>`),
    section('Remix auto-save', '<div id="remix-autocomplete-demo"></div>'),
  )
  const fields = [...c.querySelectorAll<HTMLElement & { items: typeof autocompleteCities }>('um-multi-autocomplete')]
  for (const field of fields) field.items = autocompleteCities
  bindAutocompleteSearch(fields[1]!, autocompleteCities)
  c.querySelector('um-form')!.addEventListener('um-submit', event => {
    event.preventDefault()
    const data = (event as CustomEvent<{ data: FormData }>).detail.data
    c.querySelector('output')!.textContent = `Saved: ${data.getAll('destinations').join(', ')}`
  })
  return bindAutocompleteAutoSave(c, true)
}

function bindAutocompleteAutoSave(c: HTMLElement, multiple: boolean) {
  const demo = c.querySelector('#autocomplete-auto-save')!
  const field = demo.querySelector<HTMLElement & { items: typeof autocompleteCities }>('um-autocomplete, um-multi-autocomplete')!
  field.items = autocompleteCities
  let submissions = 0
  demo.addEventListener('um-selection-change', () => demo.querySelector('form')!.requestSubmit())
  demo.addEventListener('um-submit', event => {
    event.preventDefault()
    const data = (event as CustomEvent<{ data: FormData }>).detail.data
    demo.querySelector('output')!.textContent = `Saved (${++submissions}): ${data.getAll(multiple ? 'destinations' : 'city').join(', ')}`
  })
  let disposed = false
  let dispose: (() => void) | undefined
  void import('./remix-autocomplete').then(({ mountRemixAutocomplete }) => {
    if (!disposed) dispose = mountRemixAutocomplete(c.querySelector('#remix-autocomplete-demo')!, multiple, autocompleteCities)
  })
  return () => { disposed = true; dispose?.() }
}

/* ── DatePicker ───────────────────────────────── */

function calendarPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Keyboard navigation', '<um-calendar label="Appointment dates" locale="en-US" default-value="2026-09-15"></um-calendar><output aria-live="polite">Selected: 2026-09-15</output>'),
    section('Bounded selection', `<um-calendar label="Available dates" locale="en-US" default-value="2026-09-15" min="2026-09-10" max="2026-09-20" unavailable-dates='["2026-09-16"]'></um-calendar>`),
    section('Multiple months', '<um-calendar label="Travel dates" locale="uk-UA" default-value="2026-09-15" visible-months="2" show-month-and-year-pickers></um-calendar>'),
    section('Calendar systems', '<um-calendar label="Buddhist calendar" locale="th-TH-u-ca-buddhist" default-value="2026-09-15"></um-calendar>'),
  )
  c.querySelector('um-calendar')!.addEventListener('um-value-change', event => {
    c.querySelector('output')!.textContent = `Selected: ${(event as CustomEvent<{ value: string }>).detail.value}`
  })
}

function dateInputPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Native form', `<um-form><um-date-input label="Birthday" name="birthday" locale="en-US" placeholder-value="2024-01-01" required clearable></um-date-input>
      <um-button type="submit">Save birthday</um-button><um-button type="reset">Reset birthday</um-button></um-form><output aria-live="polite">No submission</output>`),
    section('Locale order', '<um-date-input label="Ukrainian date" locale="uk-UA" default-value="2026-09-15"></um-date-input>'),
    section('Zoned date and time', '<um-date-input label="Meeting" locale="en-US" default-value="2026-09-15T15:45[Europe/Kyiv]" hour-cycle="12" clearable></um-date-input>'),
    section('Validation and readonly', `<um-date-input label="Availability" locale="en-US" default-value="2026-09-15" min="2026-09-10" max="2026-09-20" unavailable-dates='["2026-09-16"]'></um-date-input>
      <um-date-input label="Read only" locale="en-US" default-value="2026-09-15" readonly clearable></um-date-input>`),
  )
  c.querySelector('um-form')!.addEventListener('um-submit', event => {
    event.preventDefault()
    const data = (event as CustomEvent<{ data: FormData }>).detail.data
    c.querySelector('output')!.textContent = `Saved: ${data.get('birthday')}`
  })
}

function datePickerPreview(c: HTMLElement) {
  const VARIANTS = ['flat', 'bordered', 'faded', 'underlined'] as const
  const COLORS = ['default', 'primary', 'secondary', 'success', 'warning', 'danger'] as const

  c.innerHTML = showcase(
    section('Booking form', `<um-form><um-date-picker label="Booking date" name="booking" locale="en-US" default-value="2026-09-15" min="2026-09-10" max="2026-10-20" unavailable-dates='["2026-09-16"]' required clearable show-month-and-year-pickers></um-date-picker>
      <um-button type="submit">Save booking</um-button><um-button type="reset">Reset booking</um-button></um-form><output aria-live="polite">No submission</output>`),
    section('Variants', grid(
      VARIANTS.map(v =>
        `<um-date-picker variant="${v}" label-placement="outside" label="${v}" placeholder="Pick a date"></um-date-picker>`
      ).join('')
    )),
    section('Colors', grid(
      COLORS.map(color =>
        `<um-date-picker variant="bordered" color="${color}" label-placement="outside" label="${color}" placeholder="Focus to see ${color}"></um-date-picker>`
      ).join('')
    )),
    section('Sizes', grid([
      '<um-date-picker variant="bordered" size="sm" label-placement="outside" label="Small" placeholder="sm"></um-date-picker>',
      '<um-date-picker variant="bordered" size="md" label-placement="outside" label="Medium" placeholder="md"></um-date-picker>',
      '<um-date-picker variant="bordered" size="lg" label-placement="outside" label="Large" placeholder="lg"></um-date-picker>',
    ].join(''))),
    section('With min/max',
      grid('<um-date-picker variant="bordered" label-placement="outside" label="Within 2026" placeholder="2026 only" min="2026-01-01" max="2026-12-31"></um-date-picker>')
    ),
    section('States', grid([
      '<um-date-picker variant="bordered" label-placement="outside" label="With error" placeholder="Invalid" error-message="Please pick a future date"></um-date-picker>',
      '<um-date-picker variant="bordered" label-placement="outside" label="Disabled" placeholder="Disabled" disabled></um-date-picker>',
    ].join(''))),
  )
  c.querySelector('um-form')!.addEventListener('um-submit', event => {
    event.preventDefault()
    const data = (event as CustomEvent<{ data: FormData }>).detail.data
    c.querySelector('output')!.textContent = `Saved: ${data.get('booking')}`
  })
}

/* ── FileUpload ───────────────────────────────── */

function fileUploadPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Single file',
      `<um-upload label="Profile photo" description="PNG or JPG up to 2MB" accept="image/png,image/jpeg" max-size="2097152"></um-upload>`
    ),
    section('Multiple files',
      `<um-form><um-upload name="attachments" label="Attachments" description="Text files, up to 5 files and 1KB each" accept=".txt" multiple max-files="5" max-size="1024" required></um-upload>
        <um-button type="submit">Save attachments</um-button><um-button type="reset">Clear attachments</um-button>
      </um-form><output aria-live="polite">No submission</output>`
    ),
    section('With hint',
      `<um-upload label="Resume" description="PDF only" accept="application/pdf" max-size="10485760" hint="Maximum 10MB"></um-upload>`
    ),
    section('Required',
      `<um-upload label="ID document" description="Upload a scan of your ID" required></um-upload>`
    ),
    section('Disabled',
      `<um-upload label="Locked" description="Upload disabled while plan is free" disabled></um-upload>`
    ),
    section('With error',
      `<um-upload label="Broken upload" description="Retry after fixing" error-message="File too large"></um-upload>`
    ),
  )
  c.querySelector('um-form')!.addEventListener('um-submit', event => {
    event.preventDefault()
    const data = (event as CustomEvent<{ data: FormData }>).detail.data
    c.querySelector('output')!.textContent = `Saved: ${data.getAll('attachments').map(file => file instanceof File ? `${file.name} (${file.size} B)` : file).join(', ')}`
  })
}

/* ── Spacer ───────────────────────────────────── */

function spacerPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Block spacer (y)',
      `<div style="display:flex;flex-direction:column;align-items:stretch;background:var(--bg-surface);border:1px dashed var(--border);border-radius:8px;padding:8px">
        <div style="background:var(--bg-raised);padding:8px;border-radius:4px">Above</div>
        <um-spacer y="24"></um-spacer>
        <div style="background:var(--bg-raised);padding:8px;border-radius:4px">Below (24px)</div>
      </div>`
    ),
    section('Inline spacer (x)',
      `<div style="display:flex;align-items:center;background:var(--bg-surface);border:1px dashed var(--border);border-radius:8px;padding:8px">
        <div style="background:var(--bg-raised);padding:8px;border-radius:4px">Left</div>
        <um-spacer x="40" inline></um-spacer>
        <div style="background:var(--bg-raised);padding:8px;border-radius:4px">Right (40px gap)</div>
      </div>`
    ),
  )
}

/* ── List (Listbox) ───────────────────────────── */

function listPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Default', `<um-listbox label="File actions" style="max-width:320px">
      <um-listbox-item value="new">New file</um-listbox-item>
      <um-listbox-item value="open">Open file</um-listbox-item>
      <um-listbox-item value="save">Save</um-listbox-item>
      <um-listbox-item value="export">Export</um-listbox-item>
    </um-listbox><output aria-live="polite">Choose an action</output>`),
    section('With sections', `<um-listbox label="Grouped actions" style="max-width:320px">
      <um-listbox-section title="Actions">
        <um-listbox-item value="edit">Edit</um-listbox-item>
        <um-listbox-item value="duplicate">Duplicate</um-listbox-item>
      </um-listbox-section>
      <um-listbox-section title="Danger">
        <um-listbox-item value="archive" disabled>Archive (locked)</um-listbox-item>
        <um-listbox-item value="delete">Delete</um-listbox-item>
      </um-listbox-section>
    </um-listbox><output aria-live="polite">Choose an action</output>`),
    section('Single selection', `<um-listbox label="Single choice" selection-mode="single" disallow-empty-selection style="max-width:320px">
      <um-listbox-item value="a" selected>Option A</um-listbox-item>
      <um-listbox-item value="b">Option B</um-listbox-item>
      <um-listbox-item value="c">Option C</um-listbox-item>
    </um-listbox><output aria-live="polite">Selected: a</output>`),
    section('Multiple selection', `<um-listbox label="Fruit selection" selection-mode="multiple" style="max-width:320px">
      <um-listbox-item value="apple" selected>Apple</um-listbox-item>
      <um-listbox-item value="banana" selected>Banana</um-listbox-item>
      <um-listbox-item value="cherry" disabled>Cherry</um-listbox-item>
      <um-listbox-item value="date">Date</um-listbox-item>
    </um-listbox><output aria-live="polite">Selected: apple, banana</output>`),
    section('Horizontal', `<um-listbox label="Horizontal choices" orientation="horizontal" selection-mode="single" default-selected-keys='["center"]'>
      <um-listbox-item value="left">Left</um-listbox-item>
      <um-listbox-item value="center">Center</um-listbox-item>
      <um-listbox-item value="right">Right</um-listbox-item>
    </um-listbox><output aria-live="polite">Selected: center</output>`),
  )
  bindCollectionPreview(c)
}

function menuPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Actions', `<um-menu label="Document actions" close-on-select="false" style="max-width:320px">
      <um-menu-section title="File">
        <um-menu-item value="new" text-value="New file"><span class="menu-item-content">New file</span><span class="menu-item-shortcut">⌘N</span></um-menu-item>
        <um-menu-item value="copy">Copy link</um-menu-item>
        <um-menu-item value="archive" disabled>Archive (locked)</um-menu-item>
      </um-menu-section>
      <um-menu-divider></um-menu-divider>
      <um-menu-section title="Danger"><um-menu-item value="delete" danger>Delete</um-menu-item></um-menu-section>
    </um-menu><output aria-live="polite">Choose an action</output>`),
    section('Single selection', `<um-menu label="Sort order" selection-mode="single" disallow-empty-selection close-on-select="false" default-selected-keys='["name"]'>
      <um-menu-item value="name">Name</um-menu-item><um-menu-item value="date">Date</um-menu-item><um-menu-item value="size">Size</um-menu-item>
    </um-menu><output aria-live="polite">Selected: name</output>`),
    section('Multiple selection', `<um-menu label="Text formatting" selection-mode="multiple" close-on-select="false">
      <um-menu-item value="bold">Bold</um-menu-item><um-menu-item value="italic">Italic</um-menu-item><um-menu-item value="underline">Underline</um-menu-item>
    </um-menu><output aria-live="polite">Selected: none</output>`),
    section('Close requests', `<um-menu label="Dismissable actions">
      <um-menu-item value="save">Save</um-menu-item><um-menu-item value="cancel">Cancel</um-menu-item>
    </um-menu><output aria-live="polite">Choose an action or press Escape</output>`),
  )
  bindCollectionPreview(c)
  c.querySelector('um-menu[label="Dismissable actions"]')!.addEventListener('um-close', event => {
    const { reason } = (event as CustomEvent<{ reason: string }>).detail
    c.querySelectorAll('output')[3]!.textContent = `Close requested: ${reason}`
  })
}

function bindCollectionPreview(c: HTMLElement) {
  for (const collection of c.querySelectorAll('um-listbox, um-menu')) {
    const output = collection.closest('.showcase__section')!.querySelector('output')!
    collection.addEventListener('um-selection-change', event => {
      const { selectedKeys } = (event as CustomEvent<{ selectedKeys: string[] }>).detail
      output.textContent = `Selected: ${selectedKeys.join(', ') || 'none'}`
    })
    collection.addEventListener('um-action', event => {
      if (collection.hasAttribute('selection-mode')) return
      output.textContent = `Action: ${(event as CustomEvent<{ key: string }>).detail.key}`
    })
  }
}

/* ── ScrollArea (scroll-shadow) ───────────────── */

function scrollAreaPreview(c: HTMLElement) {
  const tallContent = Array.from({length: 30}, (_, i) =>
    `<div style="padding:8px 12px;border-bottom:1px solid var(--border)">Row ${i + 1}</div>`
  ).join('')
  const wideContent = Array.from({length: 30}, (_, i) =>
    `<div style="padding:8px 12px;border-right:1px solid var(--border);min-width:120px">Col ${i + 1}</div>`
  ).join('')

  c.innerHTML = showcase(
    section('Vertical',
      `<um-scroll-shadow label="Scrollable rows" style="height:180px;width:240px;background:var(--bg-surface);border:1px solid var(--border);border-radius:8px">
        ${tallContent}
      </um-scroll-shadow>`
    ),
    section('Horizontal',
      `<um-scroll-shadow label="Scrollable columns" orientation="horizontal" style="height:60px;width:360px;background:var(--bg-surface);border:1px solid var(--border);border-radius:8px">
        <div style="display:flex">${wideContent}</div>
      </um-scroll-shadow>`
    ),
    section('Custom shadow size',
      `<um-scroll-shadow label="Custom shadow rows" size="60" style="height:180px;width:240px;background:var(--bg-surface);border:1px solid var(--border);border-radius:8px">
        ${tallContent}
      </um-scroll-shadow>`
    ),
  )
}

/* ── IconButton ───────────────────────────────── */

function iconButtonPreview(c: HTMLElement) {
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

/* ── Toast ────────────────────────────────────── */

function toastPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Trigger toasts', [
      `<button class="showcase__trigger" data-toast='{"title":"Saved","description":"Your changes are safe.","color":"success"}'>Success</button>`,
      `<button class="showcase__trigger" data-toast='{"title":"Heads up","description":"Something needs your attention.","color":"warning"}'>Warning</button>`,
      `<button class="showcase__trigger" data-toast='{"title":"Error","description":"Something went wrong.","color":"danger"}'>Error</button>`,
      `<button class="showcase__trigger" data-toast='{"title":"Info","description":"Just a heads up.","color":"primary"}'>Info</button>`,
      `<button class="showcase__trigger" data-toast='{"title":"Keep this notification","description":"Dismiss when finished.","duration":0}'>Persistent</button>`,
    ].join('')),
    `<um-toast-region placement="top-right"></um-toast-region>`,
  )

  const region = c.querySelector('um-toast-region') as UmToastRegion
  c.querySelectorAll<HTMLButtonElement>('[data-toast]').forEach(btn => {
    btn.addEventListener('click', () => {
      region.addToast(JSON.parse(btn.dataset.toast!) as UmToastOptions)
    })
  })
}

/* ── Preview registry ─────────────────────────── */

function formPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Native validation', `<um-form>
      <label>Email <input name="email" type="email" required></label>
      <um-button type="submit" name="action" value="save" color="primary">Save</um-button>
      <um-button type="reset">Reset</um-button>
    </um-form><output aria-live="polite"></output>`),
  )
  c.querySelector('um-form')!.addEventListener('um-submit', (event) => {
    event.preventDefault()
    const data = (event as CustomEvent<{ data: FormData }>).detail.data
    c.querySelector('output')!.textContent = `Saved ${data.get('email')}`
  })
  return appendRemixNavigation(c, 'form')
}

function paginationPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Pages', '<um-pagination total="20" show-controls label="Results pages"></um-pagination><output aria-live="polite">Page 1</output>'),
    section('Styled pagination with three-page jumps', '<um-pagination total="30" page="10" show-controls color="secondary" radius="full" dots-jump="3" label="Chapter pages"></um-pagination>'),
    section('Localized labels', '<um-pagination data-localized-pagination total="12" page="4" show-controls color="success" label="Сторінки результатів"></um-pagination>'),
    section('Compact', '<um-pagination total="5" compact loop label="Compact pages"></um-pagination>'),
    section('Disabled', '<um-pagination total="10" page="5" disabled show-controls label="Disabled pages"></um-pagination>'),
    section('Vue', '<div id="vue-pagination-demo"></div>'),
    section('Svelte', '<div id="svelte-pagination-demo"></div>'),
    section('Solid', '<div id="solid-pagination-demo"></div>'),
  )
  c.querySelector('um-pagination')!.addEventListener('um-change', (event) => {
    c.querySelector('output')!.textContent = `Page ${(event as CustomEvent<{ page: number }>).detail.page}`
  })
  const localized = c.querySelector<UmPagination>('[data-localized-pagination]')!
  localized.getItemAriaLabel = (value, page) => typeof value === 'number' ? `Сторінка ${page}`
    : value === 'previous' ? 'Попередня сторінка' : value === 'next' ? 'Наступна сторінка'
    : value === 'start-ellipsis' ? `Назад до сторінки ${page}` : `Вперед до сторінки ${page}`
  let disposed = false
  let disposeFrameworks: (() => void) | undefined
  void import('./framework-pagination').then(({ mountVuePagination, mountSveltePagination }) => {
    if (disposed) return
    const disposeVue = mountVuePagination(c.querySelector('#vue-pagination-demo')!)
    const disposeSvelte = mountSveltePagination(c.querySelector('#svelte-pagination-demo')!)
    disposeFrameworks = () => { disposeVue(); disposeSvelte() }
  })
  let disposeSolid: (() => void) | undefined
  void import('./solid-examples').then(({ mountSolidPagination }) => {
    if (!disposed) disposeSolid = mountSolidPagination(c.querySelector('#solid-pagination-demo')!)
  })
  return () => { disposed = true; disposeFrameworks?.(); disposeSolid?.() }
}

function checkboxGroupPreview(c: HTMLElement) {
  const cities = `<um-checkbox value="kyiv">Kyiv</um-checkbox>
    <um-checkbox value="lviv">Lviv</um-checkbox>
    <um-checkbox value="odesa">Odesa</um-checkbox>
    <um-checkbox value="kharkiv" disabled>Kharkiv (unavailable)</um-checkbox>`
  c.innerHTML = showcase(
    section('Selection', `<um-checkbox-group label="Cities" name="cities" default-value='["kyiv"]' description="Choose your destinations">${cities}</um-checkbox-group><output aria-live="polite">Selected: kyiv</output>`),
    section('Horizontal', `<um-checkbox-group label="Weekend cities" orientation="horizontal" color="success" size="lg" radius="full" default-value='["lviv"]'>${cities}</um-checkbox-group>`),
    section('Validation and reset', `<um-form>
      <um-checkbox-group label="Required destinations" name="destinations" required description="Choose at least one destination">${cities}</um-checkbox-group>
      <div><um-button type="submit" color="primary">Save destinations</um-button><um-button type="reset">Reset destinations</um-button></div>
    </um-form><output aria-live="polite"></output>`),
    section('Disabled and readonly', `<um-checkbox-group label="Disabled cities" disabled default-value='["kyiv"]'>${cities}</um-checkbox-group>
      <um-checkbox-group label="Readonly cities" readonly default-value='["lviv"]'>${cities}</um-checkbox-group>`),
    section('Vue', '<div id="vue-checkbox-group-demo"></div>'),
    section('Svelte', '<div id="svelte-checkbox-group-demo"></div>'),
    section('Solid', '<div id="solid-checkbox-group-demo"></div>'),
  )
  c.querySelector('um-checkbox-group')!.addEventListener('um-change', event => {
    const { value } = (event as CustomEvent<{ value: string[] }>).detail
    c.querySelector('output')!.textContent = `Selected: ${value.join(', ') || 'none'}`
  })
  c.querySelector('um-form')!.addEventListener('um-submit', event => {
    event.preventDefault()
    const { data } = (event as CustomEvent<{ data: FormData }>).detail
    c.querySelectorAll('output')[1]!.textContent = `Saved: ${data.getAll('destinations').join(', ')}`
  })
  let disposed = false
  let disposeFrameworks: (() => void) | undefined
  void import('./framework-checkbox-group').then(({ mountVueCheckboxGroup, mountSvelteCheckboxGroup }) => {
    if (disposed) return
    const disposeVue = mountVueCheckboxGroup(c.querySelector('#vue-checkbox-group-demo')!)
    const disposeSvelte = mountSvelteCheckboxGroup(c.querySelector('#svelte-checkbox-group-demo')!)
    disposeFrameworks = () => { disposeVue(); disposeSvelte() }
  })
  let disposeSolid: (() => void) | undefined
  void import('./solid-examples').then(({ mountSolidCheckboxGroup }) => {
    if (!disposed) disposeSolid = mountSolidCheckboxGroup(c.querySelector('#solid-checkbox-group-demo')!)
  })
  return () => { disposed = true; disposeFrameworks?.(); disposeSolid?.() }
}

const previews: Record<string, (container: HTMLElement) => void | (() => void)> = {
  'umsystem-workflow': workflowPreview,
  'copy-button': withFrameworkPreview(copyButtonPreview, 'copy-button'),
  'empty-state': withFrameworkPreview(emptyStatePreview, 'empty-state'),
  'search-input': withFrameworkPreview(searchInputPreview, 'search-input'),
  stat: withFrameworkPreview(statPreview, 'stat'),
  stepper: withFrameworkPreview(stepperPreview, 'stepper'),
  'nav-link': withFrameworkPreview(navLinkPreview, 'nav-link'),
  autocomplete: autocompletePreview,
  "multi-autocomplete": multiAutocompletePreview,
  calendar: calendarPreview,
  "date-input": dateInputPreview,
  'checkbox-group': checkboxGroupPreview,
  pagination: paginationPreview,
  form: formPreview,
  button: buttonPreview,
  input: inputPreview,
  textarea: textareaPreview,
  checkbox: checkboxPreview,
  radio: radioPreview,
  switch: switchPreview,
  select: selectPreview,
  'number-input': numberInputPreview,
  slider: sliderPreview,
  'toggle-button': toggleButtonPreview,
  'input-otp': inputOtpPreview,
  card: cardPreview,
  avatar: avatarPreview,
  user: userPreview,
  badge: badgePreview,
  chip: chipPreview,
  table: tablePreview,
  divider: dividerPreview,
  skeleton: skeletonPreview,
  code: codePreview,
  kbd: kbdPreview,
  snippet: snippetPreview,
  image: imagePreview,
  tabs: tabsPreview,
  accordion: accordionPreview,
  breadcrumb: breadcrumbPreview,
  navbar: navbarPreview,
  link: linkPreview,
  alert: alertPreview,
  spinner: spinnerPreview,
  progress: progressPreview,
  'progress-circle': progressCirclePreview,
  modal: withDialogFrameworkPreview(modalPreview, 'modal'),
  'alert-dialog': withDialogFrameworkPreview(alertDialogPreview, 'alert-dialog'),
  drawer: withDialogFrameworkPreview(drawerPreview, 'drawer'),
  popover: popoverPreview,
  tooltip: tooltipPreview,
  dropdown: dropdownPreview,
  'icon-button': iconButtonPreview,
  toast: toastPreview,
  toggle: togglePreview,
  'button-group': buttonGroupPreview,
  'date-picker': datePickerPreview,
  'file-upload': fileUploadPreview,
  spacer: spacerPreview,
  list: listPreview,
  menu: menuPreview,
  'scroll-area': scrollAreaPreview,
  stack: stackPreview,
  grid: gridPreview,
  container: containerPreview,
  'aspect-ratio': aspectRatioPreview,
  timeline: timelinePreview,
  'key-value': keyValuePreview,
  banner: bannerPreview,
  'sidebar-nav': sidebarNavPreview,
  'floating-action': floatingActionPreview,
  tag: tagPreview,
  counter: counterPreview,
  hooks: hooksPreview,
}

let activeCleanup: (() => void) | undefined
export function disposePreview() {
  activeCleanup?.()
  activeCleanup = undefined
}

export function renderPreview(slug: string, container: HTMLElement): boolean {
  disposePreview()
  const render = previews[slug]
  if (!render) return false
  activeCleanup = render(container) || undefined
  return true
}

export function hasPreview(slug: string): boolean {
  return slug in previews
}


function appendRemixNavigation(container: HTMLElement, kind: 'link' | 'form'): () => void {
  const section = document.createElement('section')
  section.className = 'showcase__section'
  const heading = document.createElement('h3')
  heading.textContent = 'Remix 1.3'
  const host = document.createElement('div')
  section.append(heading, host)
  container.append(section)
  let disposed = false
  let cleanup: (() => void) | undefined
  void import('./remix-navigation').then(({ mountRemixNavigation }) => {
    if (!disposed) cleanup = mountRemixNavigation(host, kind)
  })
  return () => { disposed = true; cleanup?.() }
}
