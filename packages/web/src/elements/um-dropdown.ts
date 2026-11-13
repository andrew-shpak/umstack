import '@umstack/core/css/dropdown'
import { ControlledDismiss, OverlayTrigger, hidePopup, showPopup } from './um-popover.js'

let dropdownCounter = 0

function isWhitespace(node: Node) {
  return node.nodeType === Node.TEXT_NODE && !node.textContent?.trim()
}

export class UmDropdown extends HTMLElement {
  static observedAttributes = [
    'open', 'disable-animation', 'placement',
  ]

  private _menuEl: HTMLElement | null = null
  private _trigger: OverlayTrigger | null = null
  private _dismiss = new ControlledDismiss(this, () => this._emit(false))
  private _id: string
  private _triggerId: string

  constructor() {
    super()
    const count = dropdownCounter++
    this._id = `um-dropdown-${count}`
    this._triggerId = `um-dropdown-trigger-${count}`
  }

  connectedCallback() {
    if (!this._menuEl) this._build()
    this._trigger!.connect()
    this._patch()
  }

  disconnectedCallback() {
    this._trigger?.disconnect()
    this._dismiss.update(false)
  }

  attributeChangedCallback(name: string, _oldValue: string | null, newValue: string | null) {
    if (!this.isConnected || !this._menuEl) return
    if (name === 'open' && newValue == null) hidePopup(this._menuEl)
    this._patch()
  }

  private get _controlled() { return this.hasAttribute('open') }

  private _emit(open: boolean) {
    this.dispatchEvent(new CustomEvent('um-open-change', {
      detail: { open },
      bubbles: true,
      composed: true,
    }))
  }

  private _items(): HTMLElement[] {
    return Array.from(this._menuEl!.querySelectorAll<HTMLElement>('.dropdown-item:not([data-disabled])'))
  }

  private _focusItem(index: number) {
    const items = this._items()
    if (items.length === 0) return
    items[(index + items.length) % items.length]!.focus()
  }

  /** Closes the menu (or asks the controller to) and returns focus to the trigger. */
  private _close(restoreFocus: boolean) {
    if (this._controlled) this._emit(false)
    else hidePopup(this._menuEl!)
    if (restoreFocus) this._trigger!.invoker?.focus()
  }

  /**
   * Captures authored children exactly once. A `[slot=trigger]` element, or
   * otherwise the nodes that are not `um-dropdown-item`s, form the trigger.
   */
  private _build() {
    const authored = Array.from(this.childNodes)
    const slotted = authored.find((n): n is Element => n instanceof Element && n.getAttribute('slot') === 'trigger')
    const isItem = (n: Node) => n instanceof Element && (n.localName === 'um-dropdown-item' || n.classList.contains('dropdown-item'))
    const triggerNodes = slotted ? [slotted] : authored.filter((n) => !isItem(n))
    const content = authored.filter((n) => !triggerNodes.includes(n))
    const label = triggerNodes.filter((n) => !isWhitespace(n))
    // Trim surrounding whitespace of a text label so the trigger reads as authored.
    for (const node of label) {
      if (node.nodeType === Node.TEXT_NODE) node.textContent = node.textContent!.trim()
    }

    const menu = document.createElement('div')
    menu.id = this._id
    menu.className = 'dropdown'
    menu.setAttribute('role', 'menu')
    menu.append(...content.filter((n) => !isWhitespace(n)))
    menu.addEventListener('toggle', (e) => {
      const nextOpen = (e as ToggleEvent).newState === 'open'
      this._trigger?.sync()
      this._dismiss.update(nextOpen && this._controlled)
      if (nextOpen) this._focusItem(0)
      this._emit(nextOpen)
    })
    menu.addEventListener('click', (e) => {
      const item = (e.target as Element | null)?.closest?.('.dropdown-item')
      if (!item || item.hasAttribute('data-disabled')) return
      this._close(true)
    })
    menu.addEventListener('keydown', (e) => {
      const items = this._items()
      const index = items.indexOf(document.activeElement as HTMLElement)
      switch (e.key) {
        case 'ArrowDown': this._focusItem(index + 1); break
        case 'ArrowUp': this._focusItem(index < 0 ? -1 : index - 1); break
        case 'Home': this._focusItem(0); break
        case 'End': this._focusItem(-1); break
        case 'Escape': this._close(true); break
        case 'Enter':
        case ' ':
          if (index >= 0) items[index]!.click()
          break
        case 'Tab': this._close(false); return
        default: return
      }
      e.preventDefault()
      e.stopPropagation()
    })
    this._menuEl = menu

    this._trigger = new OverlayTrigger(label, {
      className: 'dropdown-trigger',
      popup: menu,
      hasPopup: () => 'menu',
      controlled: () => this._controlled,
      requestToggle: () => this._emit(!this.hasAttribute('open')),
      fallbackId: this._triggerId,
    })
    this._trigger.wrapper.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
      e.preventDefault()
      if (menu.matches(':popover-open')) this._focusItem(e.key === 'ArrowDown' ? 0 : -1)
      else if (this._controlled) this._emit(true)
      else showPopup(menu, this._trigger!.invoker)
    })
    this.replaceChildren(this._trigger.wrapper, menu)
  }

  private _patch() {
    const menu = this._menuEl!
    const controlled = this._controlled
    const mode = controlled ? 'manual' : 'auto'
    if (menu.getAttribute('popover') !== mode) menu.setAttribute('popover', mode)
    menu.toggleAttribute('data-disable-animation', this.hasAttribute('disable-animation'))
    const placement = this.getAttribute('placement')
    if (placement) menu.dataset.placement = placement
    else delete menu.dataset.placement

    if (controlled) showPopup(menu, this._trigger!.invoker)
    this._trigger!.sync()
    const invokerId = this._trigger!.invoker?.id
    if (invokerId) menu.setAttribute('aria-labelledby', invokerId)
    else menu.removeAttribute('aria-labelledby')
    this._dismiss.update(controlled && menu.matches(':popover-open'))
  }
}

export class UmDropdownItem extends HTMLElement {
  static observedAttributes = ['active', 'disabled', 'danger']

  private _el: HTMLElement | null = null

  connectedCallback() {
    if (!this._el) this._build()
    this._patch()
  }

  attributeChangedCallback() {
    if (!this._el) return
    this._patch()
  }

  /** Captures authored children once so moving the item never discards them. */
  private _build() {
    const el = document.createElement('button')
    el.type = 'button'
    el.className = 'dropdown-item'
    el.setAttribute('role', 'menuitem')
    el.append(...Array.from(this.childNodes))
    this.setAttribute('role', 'none')
    this.replaceChildren(el)
    this._el = el
  }

  private _patch() {
    const el = this._el! as HTMLButtonElement
    const active = this.hasAttribute('active')
    const disabled = this.hasAttribute('disabled')
    el.disabled = disabled
    const danger = this.hasAttribute('danger')

    if (active) el.dataset.active = 'true'; else delete el.dataset.active
    if (danger) el.dataset.danger = 'true'; else delete el.dataset.danger
    if (disabled) {
      el.dataset.disabled = 'true'
      el.setAttribute('aria-disabled', 'true')
    } else {
      delete el.dataset.disabled
      el.removeAttribute('aria-disabled')
    }
    // Roving focus: the menu moves focus with arrow keys, so items are not tab stops.
    el.tabIndex = -1
  }
}
