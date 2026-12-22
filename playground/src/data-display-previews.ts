import { item, section, showcase } from './showcase'

/* ── Card ─────────────────────────────────────── */

export function cardPreview(c: HTMLElement) {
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

export function avatarPreview(c: HTMLElement) {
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

export function userPreview(c: HTMLElement) {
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

export function badgePreview(c: HTMLElement) {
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

export function chipPreview(c: HTMLElement) {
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

export function tablePreview(c: HTMLElement) {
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

/* ── Code ─────────────────────────────────────── */

export function codePreview(c: HTMLElement) {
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

export function kbdPreview(c: HTMLElement) {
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

export function snippetPreview(c: HTMLElement) {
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

export function imagePreview(c: HTMLElement) {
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
