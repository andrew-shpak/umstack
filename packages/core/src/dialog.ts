export type DialogCloseReason = 'escape' | 'backdrop' | 'action' | 'native' | 'programmatic'
export interface DialogCloseDetails {
  reason: DialogCloseReason
  returnValue: string
}
export interface DialogOptions {
  open: boolean
  dismissable?: boolean
  keyboardDismissDisabled?: boolean
  label?: string
  labelledBy?: string
  describedBy?: string
  headingSelector?: string
  bodySelector?: string
  initialFocus?: string | (() => HTMLElement | null | undefined)
  restoreFocus?: boolean
  onRequestClose?: (reason: DialogCloseReason, returnValue: string) => void
  onClose?: (reason: DialogCloseReason, returnValue: string) => void
}

/** Native modal lifecycle shared by dialog renderers; the owner controls the open state. */
export class DialogController {
  private options: DialogOptions = { open: false }
  private wasOpen = false
  private previousFocus: HTMLElement | undefined
  private pendingCloses = 0
  private reason: DialogCloseReason = 'programmatic'
  private returnValue: string | undefined
  private pointerStartedOutside = false
  constructor(readonly dialog: HTMLDialogElement, private id: string) {}

  connect(signal: AbortSignal) {
    const dialog = this.dialog
    dialog.addEventListener('cancel', event => {
      event.preventDefault()
      if (!this.options.keyboardDismissDisabled) this.requestClose('escape')
    }, { signal })
    dialog.addEventListener('pointerdown', event => { this.pointerStartedOutside = event.target === dialog && this.outside(event) }, { signal })
    dialog.addEventListener('click', event => {
      if (event.defaultPrevented) return
      const action = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-dialog-close]') : null
      if (action?.closest('dialog') === dialog) {
        this.requestClose('action', action.getAttribute('data-dialog-close') || action.getAttribute('value') || '')
      } else if (event.target === dialog && this.options.dismissable && this.pointerStartedOutside && this.outside(event)) {
        this.requestClose('backdrop')
      }
      this.pointerStartedOutside = false
    }, { signal })
    dialog.addEventListener('submit', event => {
      const form = event.target
      if (event.defaultPrevented || !(form instanceof HTMLFormElement) || form.closest('dialog') !== dialog) return
      const submitter = event.submitter
      const method = submitter?.getAttribute('formmethod') ?? form.getAttribute('method')
      if (method?.toLowerCase() !== 'dialog') return
      event.preventDefault()
      this.requestClose('action', submitter?.getAttribute('value') ?? '')
    }, { signal })
    dialog.addEventListener('close', () => {
      if (this.pendingCloses) { this.pendingCloses--; return }
      if (dialog.open || !this.wasOpen) return
      const value = dialog.returnValue
      const onClose = this.options.onClose
      const onRequestClose = this.options.open ? this.options.onRequestClose : undefined
      this.finishClose('native', false)
      onRequestClose?.('native', value)
      onClose?.('native', value)
    }, { signal })
    const observer = new MutationObserver(() => this.label())
    observer.observe(dialog, { subtree: true, childList: true, attributes: true, attributeFilter: ['id', 'class'] })
    signal.addEventListener('abort', () => {
      observer.disconnect()
      if (dialog.open) dialog.close()
      this.pendingCloses = 0
      this.wasOpen = false
      this.restoreFocus()
    }, { once: true })
  }
  update(options: DialogOptions) {
    this.options = options
    this.label()
    if (options.open && !this.dialog.open && this.dialog.isConnected) {
      this.previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : undefined
      this.dialog.returnValue = ''
      this.reason = 'programmatic'
      this.returnValue = undefined
      this.dialog.showModal()
      this.wasOpen = true
      const focus = typeof options.initialFocus === 'function' ? options.initialFocus() : options.initialFocus ? this.dialog.querySelector<HTMLElement>(options.initialFocus) : undefined
      if (focus && this.dialog.contains(focus)) focus.focus({ preventScroll: true })
    } else if (!options.open && this.dialog.open) {
      this.pendingCloses++
      this.dialog.close(this.returnValue ?? this.dialog.returnValue)
      this.finishClose(this.reason)
    } else if (options.open && this.dialog.open) {
      this.wasOpen = true
      // An owner update that keeps the dialog open rejects the pending request.
      this.reason = 'programmatic'
      this.returnValue = undefined
    }
  }
  requestClose(reason: DialogCloseReason = 'action', returnValue = '') {
    if (!this.dialog.open) return
    this.reason = reason
    this.returnValue = returnValue
    this.options.onRequestClose?.(reason, returnValue)
  }
  private finishClose(reason: DialogCloseReason, notify = true) {
    if (!this.wasOpen) return
    this.wasOpen = false
    const value = this.dialog.returnValue
    this.reason = 'programmatic'
    this.returnValue = undefined
    this.restoreFocus()
    if (notify) this.options.onClose?.(reason, value)
  }
  private restoreFocus() {
    const target = this.previousFocus
    this.previousFocus = undefined
    if (this.options.restoreFocus !== false && target?.isConnected && (document.activeElement === document.body || this.dialog.contains(document.activeElement))) target.focus({ preventScroll: true })
  }
  private outside(event: MouseEvent) {
    const rect = this.dialog.getBoundingClientRect()
    return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom
  }
  private label() {
    const options = this.options
    const resolve = (selector: string | undefined, suffix: string) => {
      const node = selector ? [...this.dialog.querySelectorAll<HTMLElement>(selector)].find(node => node.closest('dialog') === this.dialog) : undefined
      if (!node) return undefined
      if (!node.id) node.id = `${this.id}-${suffix}`
      return node.id
    }
    const attributes = {
      'aria-label': options.label,
      'aria-labelledby': options.labelledBy ?? (options.label ? undefined : resolve(options.headingSelector, 'heading')),
      'aria-describedby': options.describedBy ?? resolve(options.bodySelector, 'body'),
    }
    for (const [name, value] of Object.entries(attributes)) {
      if (value) this.dialog.setAttribute(name, value)
      else this.dialog.removeAttribute(name)
    }
    this.dialog.setAttribute('aria-modal', 'true')
  }
}
