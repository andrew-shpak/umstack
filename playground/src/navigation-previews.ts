import { appendRemixNavigation } from './append-remix-navigation'
import { item, section, showcase } from './showcase'
import type { UmAccordion, UmPagination } from '@umstack/web'

/* ── Tabs ─────────────────────────────────────── */

export function tabsPreview(c: HTMLElement) {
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

export function accordionPreview(c: HTMLElement) {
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

export function breadcrumbPreview(c: HTMLElement) {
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

export function navbarPreview(c: HTMLElement) {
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

export function linkPreview(c: HTMLElement) {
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

export function paginationPreview(c: HTMLElement) {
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
