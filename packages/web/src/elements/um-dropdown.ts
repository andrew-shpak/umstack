import '@umstack/core/css/dropdown'

let dropdownCounter = 0

export class UmDropdown extends HTMLElement {
  static observedAttributes = [
    'open', 'disable-animation',
  ]

  private _menuEl: HTMLElement | null = null
  private _triggerEl: HTMLElement | null = null
  private _id: string
  private _triggerId: string

  constructor() {
    super()
    const count = dropdownCounter++
    this._id = `um-dropdown-${count}`
    this._triggerId = `um-dropdown-trigger-${count}`
  }

  connectedCallback() {
    this._render()
    if (this.hasAttribute('open')) {
      this._syncOpen(true)
    }
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null) {
    if (!this.isConnected) return

    if (name === 'open') {
      this._syncOpen(newValue != null)
      return
    }

    this._render()
    if (this.hasAttribute('open')) {
      this._syncOpen(true)
    }
  }

  private _syncOpen(isOpen: boolean) {
    if (!this._menuEl) return
    try {
      if (isOpen && !this._menuEl.matches(':popover-open')) {
        this._menuEl.showPopover()
      } else if (!isOpen && this._menuEl.matches(':popover-open')) {
        this._menuEl.hidePopover()
      }
    } catch { /* popover API not supported */ }

    if (this._triggerEl) {
      this._triggerEl.setAttribute('aria-expanded', String(isOpen))
      if (isOpen) {
        this._triggerEl.setAttribute('data-open', 'true')
      } else {
        this._triggerEl.removeAttribute('data-open')
      }
    }
  }

  private _render() {
    const disableAnimation = this.hasAttribute('disable-animation')
    const controlled = this.hasAttribute('open')

    const existingChildren = Array.from(this.childNodes).filter(
      (n) => !(n instanceof HTMLElement && (n.classList.contains('dropdown') || n.classList.contains('dropdown-trigger')))
    )

    // Trigger
    const triggerBtn = document.createElement('button')
    triggerBtn.id = this._triggerId
    triggerBtn.type = 'button'
    triggerBtn.className = 'dropdown-trigger'
    if (!controlled) {
      triggerBtn.setAttribute('popovertarget', this._id)
    }
    triggerBtn.setAttribute('aria-controls', this._id)
    triggerBtn.setAttribute('aria-haspopup', 'menu')
    this._triggerEl = triggerBtn

    triggerBtn.addEventListener('click', (e) => {
      if (!controlled) return
      e.preventDefault()
      const isOpen = this.hasAttribute('open')
      this.dispatchEvent(new CustomEvent('um-open-change', {
        detail: { open: !isOpen },
        bubbles: true,
        composed: true,
      }))
    })

    // Menu
    const menu = document.createElement('div')
    menu.id = this._id
    menu.className = 'dropdown'
    menu.setAttribute('popover', controlled ? 'manual' : 'auto')
    menu.setAttribute('role', 'menu')
    menu.setAttribute('aria-labelledby', this._triggerId)
    if (disableAnimation) menu.dataset.disableAnimation = ''

    menu.addEventListener('toggle', (e) => {
      const toggleEvent = e as ToggleEvent
      const nextOpen = toggleEvent.newState === 'open'
      this._syncOpen(nextOpen)
      this.dispatchEvent(new CustomEvent('um-open-change', {
        detail: { open: nextOpen },
        bubbles: true,
        composed: true,
      }))
    })

    for (const child of existingChildren) {
      menu.appendChild(child)
    }

    this._menuEl = menu
    this.replaceChildren(triggerBtn, menu)
  }
}

export class UmDropdownItem extends HTMLElement {
  static observedAttributes = ['active', 'disabled', 'danger']

  connectedCallback() {
    this._render()
  }

  attributeChangedCallback() {
    if (!this.isConnected) return
    this._patch()
  }

  private _render() {
    const el = document.createElement('div')
    el.className = 'dropdown-item'
    el.setAttribute('role', 'menuitem')

    const childNodes = Array.from(this.childNodes).filter(
      (n) => !(n instanceof HTMLElement && n.classList.contains('dropdown-item'))
    )
    for (const child of childNodes) {
      el.appendChild(child)
    }

    this.replaceChildren(el)
    this._patch()
  }

  private _patch() {
    const el = this.querySelector('.dropdown-item') as HTMLElement
    if (!el) return

    const active = this.hasAttribute('active')
    const disabled = this.hasAttribute('disabled')
    const danger = this.hasAttribute('danger')

    el.dataset.active = active ? 'true' : undefined!
    el.dataset.disabled = disabled ? 'true' : undefined!
    el.dataset.danger = danger ? 'true' : undefined!

    if (active) el.dataset.active = 'true'; else delete el.dataset.active
    if (disabled) { el.dataset.disabled = 'true'; el.tabIndex = -1 } else { delete el.dataset.disabled; el.tabIndex = 0 }
    if (danger) el.dataset.danger = 'true'; else delete el.dataset.danger
  }
}
