import '@umstack/core/css/popover'

let popoverCounter = 0

export class UmPopover extends HTMLElement {
  static observedAttributes = [
    'open', 'placement', 'show-arrow', 'role', 'disable-animation',
  ]

  private _popoverEl: HTMLElement | null = null
  private _triggerEl: HTMLElement | null = null
  private _defaultId: string

  constructor() {
    super()
    this._defaultId = `um-popover-${popoverCounter++}`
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
    if (!this._popoverEl) return
    try {
      if (isOpen && !this._popoverEl.matches(':popover-open')) {
        this._popoverEl.showPopover()
      } else if (!isOpen && this._popoverEl.matches(':popover-open')) {
        this._popoverEl.hidePopover()
      }
    } catch { /* popover API not supported in test env */ }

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
    const placement = this.getAttribute('placement') || 'bottom'
    const showArrow = this.hasAttribute('show-arrow')
    const role = this.getAttribute('role') || 'dialog'
    const disableAnimation = this.hasAttribute('disable-animation')
    const resolvedId = this.id || this._defaultId
    const controlled = this.hasAttribute('open')

    // Find trigger children (first child) and content children (rest)
    const existingChildren = Array.from(this.childNodes).filter(
      (n) => !(n instanceof HTMLElement && (n.classList.contains('popover') || n.classList.contains('popover-trigger')))
    )

    // Build trigger button
    const triggerBtn = document.createElement('button')
    triggerBtn.type = 'button'
    triggerBtn.className = 'popover-trigger'
    if (!controlled) {
      triggerBtn.setAttribute('popovertarget', resolvedId)
    }
    triggerBtn.setAttribute('aria-controls', resolvedId)
    triggerBtn.setAttribute('aria-haspopup', role)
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

    // Build popover div
    const popoverDiv = document.createElement('div')
    popoverDiv.id = resolvedId
    popoverDiv.className = 'popover'
    popoverDiv.setAttribute('popover', controlled ? 'manual' : 'auto')
    popoverDiv.setAttribute('role', role)
    popoverDiv.dataset.placement = placement
    if (disableAnimation) popoverDiv.dataset.disableAnimation = ''

    popoverDiv.addEventListener('toggle', (e) => {
      const toggleEvent = e as ToggleEvent
      const nextOpen = toggleEvent.newState === 'open'
      this._syncTriggerState(nextOpen)
      this.dispatchEvent(new CustomEvent('um-open-change', {
        detail: { open: nextOpen },
        bubbles: true,
        composed: true,
      }))
    })

    if (showArrow) {
      const arrow = document.createElement('span')
      arrow.className = 'popover-arrow'
      arrow.setAttribute('aria-hidden', 'true')
      popoverDiv.appendChild(arrow)
    }

    // Move children into popover content
    for (const child of existingChildren) {
      popoverDiv.appendChild(child)
    }

    this._popoverEl = popoverDiv
    this.replaceChildren(triggerBtn, popoverDiv)
  }

  private _syncTriggerState(isOpen: boolean) {
    if (!this._triggerEl) return
    this._triggerEl.setAttribute('aria-expanded', String(isOpen))
    if (isOpen) {
      this._triggerEl.setAttribute('data-open', 'true')
    } else {
      this._triggerEl.removeAttribute('data-open')
    }
  }
}
