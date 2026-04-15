import '@umstack/core/css/drawer'
import { createXIcon } from '../icons.js'

let drawerCounter = 0

export class UmDrawer extends HTMLElement {
  static observedAttributes = [
    'open', 'placement', 'size', 'no-dismiss',
    'hide-close-button', 'disable-animation',
  ]

  private _dialog: HTMLDialogElement | null = null
  private _headerId: string
  private _bodyId: string

  constructor() {
    super()
    const id = this.id || `um-drawer-${drawerCounter++}`
    this._headerId = `${id}-header`
    this._bodyId = `${id}-body`
  }

  get headerId() { return this._headerId }
  get bodyId() { return this._bodyId }

  connectedCallback() {
    this._render()
    if (this.hasAttribute('open')) {
      this._dialog?.showModal()
    }
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null) {
    if (!this.isConnected) return

    if (name === 'open') {
      if (newValue != null) {
        this._dialog?.showModal()
      } else {
        this._dialog?.close()
      }
      return
    }

    this._render()
    if (this.hasAttribute('open')) {
      this._dialog?.showModal()
    }
  }

  private _render() {
    const hideCloseButton = this.hasAttribute('hide-close-button')
    const noDismiss = this.hasAttribute('no-dismiss')

    const dialog = document.createElement('dialog')
    dialog.className = 'drawer'

    // Data attributes with defaults
    dialog.dataset.placement = this.getAttribute('placement') || 'right'
    dialog.dataset.size = this.getAttribute('size') || 'md'

    if (this.hasAttribute('disable-animation')) dialog.dataset.disableAnimation = ''

    // ARIA
    dialog.setAttribute('aria-modal', 'true')
    dialog.setAttribute('role', 'dialog')
    dialog.setAttribute('aria-labelledby', this._headerId)
    dialog.setAttribute('aria-describedby', this._bodyId)

    // Close button
    if (!hideCloseButton) {
      const closeBtn = document.createElement('button')
      closeBtn.type = 'button'
      closeBtn.className = 'drawer-close'
      closeBtn.setAttribute('aria-label', 'Close')
      closeBtn.appendChild(createXIcon())

      closeBtn.addEventListener('click', () => {
        this.dispatchEvent(new CustomEvent('um-open-change', {
          detail: { open: false },
          bubbles: true,
          composed: true,
        }))
      })

      dialog.appendChild(closeBtn)
    }

    // Move children into dialog
    const childNodes = Array.from(this.childNodes).filter(
      (n) => !(n instanceof HTMLDialogElement)
    )
    for (const child of childNodes) {
      dialog.appendChild(child)
    }

    // Cancel event (Escape key)
    dialog.addEventListener('cancel', (e) => {
      e.preventDefault()
      if (!noDismiss) {
        this.dispatchEvent(new CustomEvent('um-open-change', {
          detail: { open: false },
          bubbles: true,
          composed: true,
        }))
      }
    })

    // Backdrop click
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog && !noDismiss) {
        this.dispatchEvent(new CustomEvent('um-open-change', {
          detail: { open: false },
          bubbles: true,
          composed: true,
        }))
      }
    })

    this._dialog = dialog
    this.replaceChildren(dialog)
  }
}

export class UmDrawerHeader extends HTMLElement {
  connectedCallback() {
    this.className = 'drawer-header'
    const drawer = this.closest('um-drawer') as any
    if (drawer?.headerId) {
      this.id = drawer.headerId
    }
  }
}

export class UmDrawerBody extends HTMLElement {
  connectedCallback() {
    this.className = 'drawer-body'
    const drawer = this.closest('um-drawer') as any
    if (drawer?.bodyId) {
      this.id = drawer.bodyId
    }
  }
}

export class UmDrawerFooter extends HTMLElement {
  connectedCallback() {
    this.className = 'drawer-footer'
  }
}
