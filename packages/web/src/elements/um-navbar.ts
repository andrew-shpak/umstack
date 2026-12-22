import '@umstack/core/css/navbar'

let menuIds = 0

/**
 * Light-DOM wrapper that renders its element once and moves authored children into it.
 * Reconnecting (e.g. moving the element) must not rebuild, or content would be lost or double-wrapped.
 */
abstract class NavbarPart<T extends HTMLElement = HTMLElement> extends HTMLElement {
  protected _el: T | null = null

  protected abstract _create(): T
  protected _patch(): void {}

  connectedCallback() {
    if (!this._el) {
      const el = this._create()
      const slot = el.querySelector<HTMLElement>('[data-slot]') ?? el
      slot.removeAttribute('data-slot')
      for (const child of Array.from(this.childNodes)) slot.appendChild(child)
      this._el = el
      this.replaceChildren(el)
    }
    this._patch()
  }

  attributeChangedCallback() {
    if (this._el) this._patch()
  }
}

function element(tag: string, className: string) {
  const el = document.createElement(tag)
  el.className = className
  return el
}

/** Toggles and menus are linked only within the same navbar. */
function scopeOf(node: HTMLElement): ParentNode | null {
  return node.closest('um-navbar')
}

function ownToggles(scope: ParentNode | null) {
  if (!scope) return []
  return Array.from(scope.querySelectorAll<UmNavbarMenuToggle>('um-navbar-menu-toggle'))
}

function ownMenus(scope: ParentNode | null) {
  if (!scope) return []
  return Array.from(scope.querySelectorAll<UmNavbarMenu>('um-navbar-menu'))
}

export class UmNavbar extends NavbarPart {
  static observedAttributes = ['position', 'bordered', 'blurred', 'max-width']

  private readonly _onToggle = (event: Event) => {
    if (!(event instanceof CustomEvent) || !(event.target instanceof UmNavbarMenuToggle)) return
    if (event.target.closest('um-navbar') !== this) return
    this._setOpen(Boolean(event.detail?.isOpen))
  }

  private readonly _onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return
    const menus = ownMenus(this).filter(menu => menu.closest('um-navbar') === this)
    if (!menus.some(menu => menu.hasAttribute('is-open'))) return
    event.preventDefault()
    const focusInMenu = menus.some(menu => menu.contains(document.activeElement))
    const toggle = ownToggles(this).find(item => item.closest('um-navbar') === this)
    this._setOpen(false)
    if (focusInMenu) toggle?.querySelector('button')?.focus()
    toggle?.dispatchEvent(new CustomEvent('toggle', { detail: { isOpen: false }, bubbles: true }))
  }

  override connectedCallback() {
    super.connectedCallback()
    this.addEventListener('toggle', this._onToggle)
    this.addEventListener('keydown', this._onKeyDown)
  }

  disconnectedCallback() {
    this.removeEventListener('toggle', this._onToggle)
    this.removeEventListener('keydown', this._onKeyDown)
  }

  protected _create() {
    const el = element('header', 'navbar')
    const container = element('div', 'navbar-container')
    container.dataset.slot = ''
    el.appendChild(container)
    return el
  }

  protected override _patch() {
    const el = this._el!
    const position = this.getAttribute('position')
    const maxWidth = this.getAttribute('max-width')

    if (position) { el.dataset.position = position } else { delete el.dataset.position }
    if (this.hasAttribute('bordered')) { el.dataset.bordered = '' } else { delete el.dataset.bordered }
    if (this.hasAttribute('blurred')) { el.dataset.blurred = '' } else { delete el.dataset.blurred }
    if (maxWidth) { el.dataset.maxWidth = maxWidth } else { delete el.dataset.maxWidth }
  }

  private _setOpen(open: boolean) {
    for (const node of [...ownMenus(this), ...ownToggles(this)]) {
      if (node.closest('um-navbar') === this) node.toggleAttribute('is-open', open)
    }
  }
}

export class UmNavbarBrand extends NavbarPart {
  protected _create() {
    return element('div', 'navbar-brand')
  }
}

export class UmNavbarContent extends NavbarPart {
  static observedAttributes = ['justify']

  protected _create() {
    return element('div', 'navbar-content')
  }

  protected override _patch() {
    const el = this._el!
    const justify = this.getAttribute('justify')
    if (justify) { el.dataset.justify = justify } else { delete el.dataset.justify }
  }
}

export class UmNavbarItem extends NavbarPart {
  static observedAttributes = ['active']

  protected _create() {
    return element('div', 'navbar-item')
  }

  protected override _patch() {
    const el = this._el!
    if (this.hasAttribute('active')) { el.dataset.active = 'true' } else { delete el.dataset.active }
  }
}

export class UmNavbarMenuToggle extends NavbarPart<HTMLButtonElement> {
  static observedAttributes = ['is-open']

  override connectedCallback() {
    const first = !this._el
    super.connectedCallback()
    if (first) {
      this._el!.addEventListener('click', () => {
        const isOpen = !this.hasAttribute('is-open')
        this.toggleAttribute('is-open', isOpen)
        this.dispatchEvent(new CustomEvent('toggle', { detail: { isOpen }, bubbles: true }))
      })
    }
    this._link()
  }

  /** The rendered button, used to link the controlling relationship. */
  get button() {
    return this._el
  }

  protected _create() {
    const btn = element('button', 'navbar-toggle') as HTMLButtonElement
    btn.type = 'button'
    btn.setAttribute('aria-label', 'Toggle navigation')
    const hasChildren = Array.from(this.childNodes).some(node =>
      node.nodeType === Node.ELEMENT_NODE || node.textContent?.trim())
    if (!hasChildren) {
      const icon = element('span', 'navbar-toggle-icon')
      icon.setAttribute('aria-hidden', 'true')
      icon.textContent = '☰'
      btn.appendChild(icon)
    }
    return btn
  }

  protected override _patch() {
    this._el!.setAttribute('aria-expanded', String(this.hasAttribute('is-open')))
  }

  private _link() {
    const menu = ownMenus(scopeOf(this)).find(item => item.menuId)
    if (menu) this._el!.setAttribute('aria-controls', menu.menuId!)
  }
}

export class UmNavbarMenu extends NavbarPart {
  static observedAttributes = ['is-open']

  override connectedCallback() {
    super.connectedCallback()
    if (!this._el!.id) this._el!.id = `um-navbar-menu-${++menuIds}`
    for (const toggle of ownToggles(scopeOf(this))) {
      if (toggle.button && !toggle.button.hasAttribute('aria-controls')) {
        toggle.button.setAttribute('aria-controls', this._el!.id)
      }
    }
  }

  /** Id of the rendered menu region, once rendered. */
  get menuId() {
    return this._el?.id || undefined
  }

  protected _create() {
    const el = element('div', 'navbar-menu')
    el.setAttribute('role', 'menu')
    return el
  }

  protected override _patch() {
    const el = this._el!
    const open = this.hasAttribute('is-open')
    el.hidden = !open
    if (open) { el.dataset.open = 'true' } else { delete el.dataset.open }
    const navbar = scopeOf(this)
    for (const toggle of ownToggles(navbar)) {
      if (toggle.closest('um-navbar') === navbar) toggle.toggleAttribute('is-open', open)
    }
  }
}
