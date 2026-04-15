import '@umstack/core/css/modal'
import { createXIcon } from '../icons.js'

let modalCounter = 0

export class UmModal extends HTMLElement {
  static observedAttributes = [
    'open', 'size', 'radius', 'placement', 'shadow', 'backdrop',
    'scroll-behavior', 'no-dismiss', 'no-keyboard-dismiss',
    'hide-close-button', 'disable-animation',
  ]

  private _dialog: HTMLDialogElement | null = null
  private _headerId: string
  private _bodyId: string

  constructor() {
    super()
    const id = this.id || `um-modal-${modalCounter++}`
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
    const noKeyboardDismiss = this.hasAttribute('no-keyboard-dismiss')

    const dialog = document.createElement('dialog')
    dialog.className = 'modal'

    // Data attributes with defaults
    dialog.dataset.size = this.getAttribute('size') || 'md'
    dialog.dataset.radius = this.getAttribute('radius') || 'lg'
    dialog.dataset.placement = this.getAttribute('placement') || 'auto'
    dialog.dataset.shadow = this.getAttribute('shadow') || 'lg'
    dialog.dataset.backdrop = this.getAttribute('backdrop') || 'opaque'
    dialog.dataset.scrollBehavior = this.getAttribute('scroll-behavior') || 'normal'

    if (!noDismiss) dialog.dataset.dismissable = ''
    if (!hideCloseButton) dialog.dataset.hasCloseButton = 'true'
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
      closeBtn.className = 'modal-close-btn'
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
      if (!noKeyboardDismiss) {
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
