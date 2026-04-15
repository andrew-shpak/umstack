import '@umstack/core/css/alert-dialog'

let alertDialogCounter = 0

export class UmAlertDialog extends HTMLElement {
  static observedAttributes = [
    'open', 'size', 'placement', 'backdrop',
    'no-dismiss', 'no-keyboard-dismiss', 'disable-animation',
  ]

  private _dialog: HTMLDialogElement | null = null
  private _headingId: string
  private _bodyId: string

  constructor() {
    super()
    const id = this.id || `um-alert-dialog-${alertDialogCounter++}`
    this._headingId = `${id}-heading`
    this._bodyId = `${id}-body`
  }

  get headingId() { return this._headingId }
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
    const noDismiss = this.hasAttribute('no-dismiss')
    const noKeyboardDismiss = this.hasAttribute('no-keyboard-dismiss')

    const dialog = document.createElement('dialog')
    dialog.className = 'alert-dialog'

    // Data attributes with defaults
    dialog.dataset.size = this.getAttribute('size') || 'sm'
    dialog.dataset.placement = this.getAttribute('placement') || 'center'
    dialog.dataset.backdrop = this.getAttribute('backdrop') || 'opaque'

    if (this.hasAttribute('disable-animation')) dialog.dataset.disableAnimation = ''

    // ARIA
    dialog.setAttribute('role', 'alertdialog')
    dialog.setAttribute('aria-modal', 'true')
    dialog.setAttribute('aria-labelledby', this._headingId)
    dialog.setAttribute('aria-describedby', this._bodyId)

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

export class UmAlertDialogHeader extends HTMLElement {
  connectedCallback() {
    this.className = 'alert-dialog-header'
  }
}

export class UmAlertDialogHeading extends HTMLElement {
  connectedCallback() {
    this.className = 'alert-dialog-heading'
    const alertDialog = this.closest('um-alert-dialog') as any
    if (alertDialog?.headingId) {
      this.id = alertDialog.headingId
    }
  }
}

export class UmAlertDialogBody extends HTMLElement {
  connectedCallback() {
    this.className = 'alert-dialog-body'
    const alertDialog = this.closest('um-alert-dialog') as any
    if (alertDialog?.bodyId) {
      this.id = alertDialog.bodyId
    }
  }
}

export class UmAlertDialogFooter extends HTMLElement {
  connectedCallback() {
    this.className = 'alert-dialog-footer'
  }
}

export class UmAlertDialogIcon extends HTMLElement {
  static observedAttributes = ['status']

  connectedCallback() {
    this._render()
  }

  attributeChangedCallback() {
    if (this.isConnected) this._render()
  }

  private _render() {
    this.className = 'alert-dialog-icon'
    this.dataset.status = this.getAttribute('status') || 'default'
    this.setAttribute('aria-hidden', 'true')
  }
}
