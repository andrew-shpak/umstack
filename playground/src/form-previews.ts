import { appendRemixNavigation } from './append-remix-navigation'
import { grid, item, section, showcase } from './showcase'

/* ── Input ────────────────────────────────────── */

export function inputPreview(c: HTMLElement) {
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

export function textareaPreview(c: HTMLElement) {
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

export function checkboxPreview(c: HTMLElement) {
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

export function checkboxGroupPreview(c: HTMLElement) {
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

/* ── Radio ────────────────────────────────────── */

export function radioPreview(c: HTMLElement) {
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

export function switchPreview(c: HTMLElement) {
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

export function selectPreview(c: HTMLElement) {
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

export function numberInputPreview(c: HTMLElement) {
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

export function sliderPreview(c: HTMLElement) {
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

export function toggleButtonPreview(c: HTMLElement) {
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

export function inputOtpPreview(c: HTMLElement) {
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

/* ── FileUpload ───────────────────────────────── */

export function fileUploadPreview(c: HTMLElement) {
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

export function formPreview(c: HTMLElement) {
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
