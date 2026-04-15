import '@umstack/web'

/* ── Helpers ───────────────────────────────────── */

function showcase(...sections: string[]): string {
  return `<div class="showcase">${sections.join('')}</div>`
}

function section(label: string, content: string): string {
  return `<div class="showcase__section">
    <h3 class="showcase__label">${label}</h3>
    <div class="showcase__row">${content}</div>
  </div>`
}

function item(label: string, content: string): string {
  return `<div class="showcase__item">
    <span class="showcase__item-label">${label}</span>
    ${content}
  </div>`
}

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
      item('full', '<um-button variant="solid" color="primary" radius="full">Pill</um-button>'),
      item('none', '<um-button variant="solid" color="primary" radius="none">Sharp</um-button>'),
    ].join('')),
    section('Icon only', [
      item('sm', '<um-button variant="solid" color="primary" size="sm" icon-only>&#10005;</um-button>'),
      item('md', '<um-button variant="solid" color="primary" size="md" icon-only>&#10005;</um-button>'),
      item('lg', '<um-button variant="solid" color="primary" size="lg" icon-only>&#10005;</um-button>'),
    ].join('')),
    section('States', [
      item('loading', '<um-button variant="solid" color="primary" loading>Saving...</um-button>'),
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
    section('States', grid([
      '<um-input variant="bordered" label-placement="outside" label="With error" placeholder="Invalid input" error-message="This field is required"></um-input>',
      '<um-input variant="bordered" label-placement="outside" label="Required" placeholder="Required field" required></um-input>',
      '<um-input variant="bordered" label-placement="outside" label="Disabled" placeholder="Cannot type here" disabled></um-input>',
      '<um-input variant="bordered" label-placement="outside" label="No clear button" placeholder="clearable: false" clearable="false"></um-input>',
    ].join(''))),
  )
}

/* ── Textarea ─────────────────────────────────── */

function textareaPreview(c: HTMLElement) {
  const VARIANTS = ['flat', 'bordered', 'faded', 'underlined'] as const

  c.innerHTML = showcase(
    section('Variants', grid(
      VARIANTS.map(v =>
        `<um-textarea variant="${v}" label-placement="outside" label="${v}" placeholder="${v} variant"></um-textarea>`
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
  const COLORS = ['primary', 'secondary', 'success', 'warning', 'danger'] as const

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
    ].join('')),
  )
}

/* ── Select ───────────────────────────────────── */

function selectPreview(c: HTMLElement) {
  const options = JSON.stringify([
    { value: 'apple', label: 'Apple' },
    { value: 'banana', label: 'Banana' },
    { value: 'cherry', label: 'Cherry' },
    { value: 'grape', label: 'Grape' },
  ])
  const escaped = options.replace(/"/g, '&quot;')

  c.innerHTML = showcase(
    section('With options', grid([
      `<um-select variant="bordered" label="Fruit" placeholder="Pick a fruit" options="${escaped}"></um-select>`,
      `<um-select variant="flat" label="Variant: flat" placeholder="Select..." options="${escaped}"></um-select>`,
    ].join(''))),
    section('Placeholder & clearable', grid([
      `<um-select variant="bordered" label="Clearable" placeholder="Clear me" clearable options="${escaped}" value="banana"></um-select>`,
    ].join(''))),
  )
}

/* ── NumberInput ──────────────────────────────── */

function numberInputPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Default',
      grid('<um-number-input variant="bordered" label="Quantity" placeholder="0" min="0" max="100" step="1"></um-number-input>')
    ),
    section('Variants', grid([
      '<um-number-input variant="flat" label="Flat" placeholder="0"></um-number-input>',
      '<um-number-input variant="bordered" label="Bordered" placeholder="0"></um-number-input>',
      '<um-number-input variant="faded" label="Faded" placeholder="0"></um-number-input>',
    ].join(''))),
    section('With stepper',
      grid('<um-number-input variant="bordered" label="Step 0.5" min="0" max="10" step="0.5" value="2.5"></um-number-input>')
    ),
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
  c.innerHTML = showcase(
    section('Variants', [
      item('default', '<um-toggle-button variant="default">Default</um-toggle-button>'),
      item('selected', '<um-toggle-button variant="default" selected>Selected</um-toggle-button>'),
    ].join('')),
    section('Toggle button group',
      `<um-toggle-button-group>
        <um-toggle-button selected>Bold</um-toggle-button>
        <um-toggle-button>Italic</um-toggle-button>
        <um-toggle-button>Underline</um-toggle-button>
      </um-toggle-button-group>`
    ),
  )
}

/* ── InputOtp ─────────────────────────────────── */

function inputOtpPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Default (6 cells)',
      '<um-input-otp length="6"></um-input-otp>'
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
    section('With image',
      item('image', '<um-avatar src="https://i.pravatar.cc/150?u=a" alt="User avatar" size="lg"></um-avatar>')
    ),
    section('Avatar group',
      `<um-avatar-group max="3">
        <um-avatar name="Alice" color="primary"></um-avatar>
        <um-avatar name="Bob" color="secondary"></um-avatar>
        <um-avatar name="Charlie" color="success"></um-avatar>
        <um-avatar name="Diana" color="warning"></um-avatar>
        <um-avatar name="Eve" color="danger"></um-avatar>
      </um-avatar-group>`
    ),
  )
}

/* ── Badge ────────────────────────────────────── */

function badgePreview(c: HTMLElement) {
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
    section('Placements', [
      item('top-right', `<um-badge content="3" color="danger" placement="top-right">
        <um-button variant="flat" icon-only>&#9993;</um-button>
      </um-badge>`),
      item('bottom-right', `<um-badge content="3" color="danger" placement="bottom-right">
        <um-button variant="flat" icon-only>&#9993;</um-button>
      </um-badge>`),
    ].join('')),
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
    ].join('')),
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
    section('Closeable',
      item('closeable', '<um-chip variant="solid" color="primary" closeable>Closeable</um-chip>')
    ),
    section('With dot',
      item('dot', '<um-chip variant="dot" color="success">Active</um-chip>')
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
  c.innerHTML = showcase(
    section('Horizontal',
      `<div style="width:100%">
        <p>Above the divider</p>
        <um-divider></um-divider>
        <p>Below the divider</p>
      </div>`
    ),
    section('Vertical',
      `<div style="display:flex;align-items:center;height:40px;gap:12px">
        <span>Left</span>
        <um-divider orientation="vertical"></um-divider>
        <span>Right</span>
      </div>`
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
      item('Save', '<um-kbd keys="command,shift">S</um-kbd>'),
    ].join('')),
  )
}

/* ── Snippet ──────────────────────────────────── */

function snippetPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Code snippet',
      `<um-snippet>pnpm add @umstack/web</um-snippet>`
    ),
    section('Variants', [
      item('bordered', '<um-snippet variant="bordered">npm install @umstack/web</um-snippet>'),
      item('flat', '<um-snippet variant="flat">yarn add @umstack/web</um-snippet>'),
    ].join('')),
  )
}

/* ── Image ────────────────────────────────────── */

function imagePreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('With src',
      `<um-image src="https://picsum.photos/300/200" alt="Sample image" width="300" height="200" radius="lg" shadow="md"></um-image>`
    ),
    section('With fallback',
      `<um-image src="https://invalid-url.test/nothing.jpg" alt="Missing" fallback="No Image" width="300" height="200" radius="lg"></um-image>`
    ),
  )
}

/* ── Tabs ─────────────────────────────────────── */

function tabsPreview(c: HTMLElement) {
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
      item('underlined', `<um-tabs variant="underlined" color="primary" default-selected-key="a">
        <um-tab-list><um-tab tab-id="a">One</um-tab><um-tab tab-id="b">Two</um-tab></um-tab-list>
      </um-tabs>`),
    ].join('')),
    section('Colors', [
      item('primary', `<um-tabs color="primary" default-selected-key="a">
        <um-tab-list><um-tab tab-id="a">Tab</um-tab><um-tab tab-id="b">Tab</um-tab></um-tab-list>
      </um-tabs>`),
      item('secondary', `<um-tabs color="secondary" default-selected-key="a">
        <um-tab-list><um-tab tab-id="a">Tab</um-tab><um-tab tab-id="b">Tab</um-tab></um-tab-list>
      </um-tabs>`),
      item('success', `<um-tabs color="success" default-selected-key="a">
        <um-tab-list><um-tab tab-id="a">Tab</um-tab><um-tab tab-id="b">Tab</um-tab></um-tab-list>
      </um-tabs>`),
    ].join('')),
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
      item('bordered', `<um-accordion variant="bordered">
        <um-accordion-item title="Bordered variant">Content inside a bordered accordion.</um-accordion-item>
      </um-accordion>`),
      item('splitted', `<um-accordion variant="splitted">
        <um-accordion-item title="Splitted variant">Content inside a splitted accordion.</um-accordion-item>
      </um-accordion>`),
    ].join('')),
  )
}

/* ── Breadcrumbs ──────────────────────────────── */

function breadcrumbPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Default',
      `<um-breadcrumbs>
        <um-breadcrumb-item href="#">Home</um-breadcrumb-item>
        <um-breadcrumb-item href="#">Components</um-breadcrumb-item>
        <um-breadcrumb-item current>Breadcrumbs</um-breadcrumb-item>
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
    section('Underline variants', [
      item('none', '<um-link underline="none" href="#" color="primary">No underline</um-link>'),
      item('hover', '<um-link underline="hover" href="#" color="primary">Underline on hover</um-link>'),
      item('always', '<um-link underline="always" href="#" color="primary">Always underlined</um-link>'),
      item('active', '<um-link underline="active" href="#" color="primary">Active underline</um-link>'),
    ].join('')),
  )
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
    ].join('')),
    section('Dismissible',
      '<um-alert color="warning" title="Heads up!" dismissible>You can dismiss this alert by clicking the close button.</um-alert>'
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
    section('Striped',
      item('striped', '<um-progress value="70" color="primary" striped label="Striped" show-value-label></um-progress>')
    ),
    section('Indeterminate',
      item('indeterminate', '<um-progress indeterminate color="primary" label="Loading..."></um-progress>')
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
}

/* ── Drawer ───────────────────────────────────── */

function drawerPreview(c: HTMLElement) {
  c.innerHTML = showcase(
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
}

/* ── Popover ──────────────────────────────────── */

function popoverPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Default',
      `<um-popover placement="bottom">
        Click me
        <div style="padding: 12px; max-width: 200px;">
          <p>This is a popover content panel. It can contain any HTML.</p>
        </div>
      </um-popover>`
    ),
    section('With arrow',
      `<um-popover placement="top" show-arrow>
        Hover target
        <div style="padding: 12px; max-width: 200px;">
          <p>Popover with an arrow pointing to the trigger.</p>
        </div>
      </um-popover>`
    ),
  )
}

/* ── Tooltip ──────────────────────────────────── */

function tooltipPreview(c: HTMLElement) {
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
  )
}

/* ── Preview registry ─────────────────────────── */

const previews: Record<string, (container: HTMLElement) => void> = {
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
  modal: modalPreview,
  drawer: drawerPreview,
  popover: popoverPreview,
  tooltip: tooltipPreview,
  dropdown: dropdownPreview,
}

export function renderPreview(slug: string, container: HTMLElement): boolean {
  const render = previews[slug]
  if (!render) return false
  render(container)
  return true
}

export function hasPreview(slug: string): boolean {
  return slug in previews
}
