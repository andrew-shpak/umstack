import { CopyController } from '@umstack/core'
import '@umstack/core/css/button'
import '@umstack/core/css/copy-button'

let nextStatusId = 0

export interface CopyButtonEventDetail { text: string }
export interface CopyButtonErrorEventDetail extends CopyButtonEventDetail { error: unknown }

export class UmCopyButton extends HTMLElement {
  static observedAttributes = [
    'text', 'label', 'pending-label', 'copied-label', 'error-label', 'disabled',
    'title', 'variant', 'color', 'size', 'radius', 'icon-only', 'disable-animation', 'reset-delay',
  ]

  private _button: HTMLButtonElement | undefined
  private _label: HTMLSpanElement | undefined
  private _status: HTMLSpanElement | undefined
  private _controller: CopyController | undefined
  private _abort: AbortController | undefined

  get text(): string { return this.getAttribute('text') ?? '' }
  set text(value: string) { this.setAttribute('text', value) }
  get disabled(): boolean { return this.hasAttribute('disabled') }
  set disabled(value: boolean) { this.toggleAttribute('disabled', value) }

  connectedCallback(): void {
    if (this._controller) return
    if (!this._button) this._buildDom()
    this._controller = new CopyController({
      text: () => this.text,
      disabled: () => this.disabled,
      resetDelay: () => this.hasAttribute('reset-delay') ? Number(this.getAttribute('reset-delay')) : 2000,
      onStateChange: () => this._paint(),
      onCopy: (text) => this.dispatchEvent(new CustomEvent<CopyButtonEventDetail>('um-copy', { detail: { text }, bubbles: true, composed: true })),
      onCopyError: (error, text) => this.dispatchEvent(new CustomEvent<CopyButtonErrorEventDetail>('um-copy-error', { detail: { text, error }, bubbles: true, composed: true })),
    })
    this._abort = new AbortController()
    this._button!.addEventListener('click', (event) => {
      if (!event.defaultPrevented) this._controller?.copy()
    }, { signal: this._abort.signal })
    this._paint()
  }

  disconnectedCallback(): void {
    this._abort?.abort()
    this._abort = undefined
    this._controller?.dispose()
    this._controller = undefined
  }

  attributeChangedCallback(): void {
    this._controller?.sync(false)
    this._paint()
  }

  private _buildDom(): void {
    const group = document.createElement('span')
    group.className = 'copy-button-group'
    const button = document.createElement('button')
    button.className = 'btn copy-button'
    button.type = 'button'
    const icons = document.createElement('span')
    icons.className = 'copy-button-icons'
    icons.setAttribute('aria-hidden', 'true')
    icons.innerHTML = `<svg class="copy-button-icon copy-button-copy-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg><svg class="copy-button-icon copy-button-check-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4 4L19 6"/></svg><svg class="copy-button-icon copy-button-error-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v5m0 3v.01"/></svg><span class="copy-button-icon copy-button-pending-icon btn-spinner"></span>`
    const label = document.createElement('span')
    label.className = 'copy-button-label'
    button.append(icons, label)
    const status = document.createElement('span')
    status.id = `um-copy-status-${++nextStatusId}`
    status.className = 'copy-button-status'
    status.setAttribute('role', 'status')
    status.setAttribute('aria-live', 'polite')
    status.setAttribute('aria-atomic', 'true')
    button.setAttribute('aria-describedby', status.id)
    group.append(button, status)
    this._button = button
    this._label = label
    this._status = status
    this.replaceChildren(group)
  }

  private _paint(): void {
    const button = this._button
    if (!button || !this._label || !this._status) return
    const state = this._controller?.state ?? 'idle'
    const label = this.getAttribute('label') ?? 'Copy'
    const feedback = state === 'pending' ? (this.getAttribute('pending-label') ?? 'Copying…')
      : state === 'copied' ? (this.getAttribute('copied-label') ?? 'Copied')
      : state === 'error' ? (this.getAttribute('error-label') ?? 'Copy failed') : ''
    button.disabled = this.disabled || !this.text || state === 'pending'
    button.dataset.state = state
    button.dataset.variant = this.getAttribute('variant') ?? 'bordered'
    button.dataset.color = this.getAttribute('color') ?? 'default'
    button.dataset.size = this.getAttribute('size') ?? 'sm'
    const radius = this.getAttribute('radius')
    if (radius) button.dataset.radius = radius
    else delete button.dataset.radius
    button.toggleAttribute('data-icon-only', this.hasAttribute('icon-only'))
    button.toggleAttribute('data-disable-animation', this.hasAttribute('disable-animation'))
    if (state === 'pending') button.setAttribute('aria-busy', 'true')
    else button.removeAttribute('aria-busy')
    if (this.hasAttribute('icon-only')) button.setAttribute('aria-label', feedback || label)
    else button.removeAttribute('aria-label')
    button.title = this.getAttribute('title') ?? ''
    this._label.hidden = this.hasAttribute('icon-only')
    this._label.textContent = feedback || label
    this._status.textContent = feedback
  }
}
