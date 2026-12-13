import { DialogController } from '@umstack/core'
import type { DialogCloseReason } from '@umstack/core'
import { createXIcon } from '../icons.js'

let nextDialog = 0
export class UmDialogBase extends HTMLElement {
  static observedAttributes = ['open', 'size', 'radius', 'placement', 'shadow', 'backdrop', 'scroll-behavior', 'dismissable', 'keyboard-dismiss', 'no-dismiss', 'no-keyboard-dismiss', 'hide-close-button', 'disable-animation', 'aria-label', 'aria-labelledby', 'aria-describedby', 'initial-focus']
  protected get kind(): 'modal' | 'drawer' | 'alert-dialog' { return 'modal' }
  private dialogId = `um-dialog-${++nextDialog}`
  private dialog: HTMLDialogElement | undefined
  private closeButton: HTMLButtonElement | undefined
  private controller: DialogController | undefined
  private events: AbortController | undefined
  get headingId() { return `${this.dialogId}-heading` }
  get headerId() { return this.headingId }
  get bodyId() { return `${this.dialogId}-body` }
  get open() { return this.hasAttribute('open') }
  set open(value: boolean) { this.toggleAttribute('open', value) }
  showModal() { this.open = true }
  close(returnValue = '') {
    if (this.dialog) this.dialog.returnValue = returnValue
    this.open = false
  }
  requestClose() { this.controller?.requestClose('action') }

  connectedCallback() {
    if (!this.dialog) this.build()
    this.adoptChildren()
    this.events?.abort()
    this.events = new AbortController()
    this.controller!.connect(this.events.signal)
    const observer = new MutationObserver(() => this.adoptChildren())
    observer.observe(this, { childList: true })
    this.events.signal.addEventListener('abort', () => observer.disconnect(), { once: true })
    this.patch()
  }
  disconnectedCallback() { this.events?.abort() }
  connectedMoveCallback() {
    // A state-preserving move must leave the native dialog and its opener in place.
  }
  attributeChangedCallback(_name: string, old: string | null, value: string | null) { if (old !== value && this.isConnected && this.dialog) this.patch() }
  private build() {
    this.dialog = document.createElement('dialog')
    this.dialog.className = this.kind
    this.dialog.setAttribute('role', this.kind === 'alert-dialog' ? 'alertdialog' : 'dialog')
    if (this.kind !== 'alert-dialog') {
      this.closeButton = document.createElement('button')
      this.closeButton.type = 'button'
      this.closeButton.className = this.kind === 'drawer' ? 'drawer-close' : 'modal-close-btn'
      this.closeButton.setAttribute('aria-label', 'Close')
      this.closeButton.setAttribute('data-dialog-close', '')
      this.closeButton.append(createXIcon())
      this.dialog.append(this.closeButton)
    }
    this.controller = new DialogController(this.dialog, this.dialogId)
    this.append(this.dialog)
  }
  private adoptChildren() {
    for (const node of [...this.childNodes]) if (node !== this.dialog) this.dialog!.append(node)
    if (this.events && !this.events.signal.aborted) this.patch()
  }
  private patch() {
    const dialog = this.dialog!
    const alert = this.kind === 'alert-dialog'
    const dismissable = !this.hasAttribute('no-dismiss') && (alert ? this.hasAttribute('dismissable') : true)
    const keyboardDismissDisabled = this.hasAttribute('no-keyboard-dismiss') || (alert ? !this.hasAttribute('keyboard-dismiss') : this.kind === 'drawer' && !dismissable)
    const defaults: Record<string, string> = this.kind === 'drawer' ? { placement: 'right', size: 'md' }
      : alert ? { size: 'sm', placement: 'center', backdrop: 'opaque' }
      : { size: 'md', radius: 'lg', placement: 'auto', shadow: 'lg', backdrop: 'opaque', 'scroll-behavior': 'normal' }
    for (const [name, fallback] of Object.entries(defaults)) dialog.setAttribute(`data-${name}`, this.getAttribute(name) || fallback)
    dialog.toggleAttribute('data-disable-animation', this.hasAttribute('disable-animation'))
    dialog.toggleAttribute('data-dismissable', dismissable)
    if (this.closeButton) {
      this.closeButton.hidden = this.hasAttribute('hide-close-button')
      if (this.closeButton.hidden) dialog.removeAttribute('data-has-close-button')
      else dialog.dataset.hasCloseButton = 'true'
    }
    this.controller!.update({ open: this.open, dismissable, keyboardDismissDisabled,
      headingSelector: alert ? '.alert-dialog-heading' : `.${this.kind}-header`, bodySelector: `.${this.kind}-body`,
      label: this.getAttribute('aria-label') ?? undefined, labelledBy: this.getAttribute('aria-labelledby') ?? undefined,
      describedBy: this.getAttribute('aria-describedby') ?? undefined, initialFocus: this.getAttribute('initial-focus') ?? undefined,
      onRequestClose: (reason, returnValue) => {
        const accepted = this.dispatchEvent(new CustomEvent('um-open-change', { detail: { open: false, reason, returnValue }, bubbles: true, composed: true, cancelable: true }))
        if (accepted) this.open = false
        else this.patch()
      },
      onClose: (reason: DialogCloseReason, returnValue: string) => this.dispatchEvent(new CustomEvent('um-close', { detail: { reason, returnValue }, bubbles: true, composed: true })),
    })
  }
}
