import '@umstack/core/css/toast'
import { bindToastTimer, ToastTimer } from '@umstack/core'
import type { SemanticColor, ToastPlacement, ToastVariant } from '@umstack/core'
import { createXIcon } from '../icons.js'

export interface UmToastOptions {
  title?: string
  description?: string
  color?: SemanticColor
  variant?: ToastVariant
  closeable?: boolean
  /** Milliseconds; zero keeps the toast until explicitly dismissed. */
  duration?: number
}

export class UmToastRegion extends HTMLElement {
  static observedAttributes = ['placement', 'label']
  private _wrapper: HTMLDivElement | undefined
  private _observer: MutationObserver | undefined

  connectedCallback() {
    this._ensureWrapper()
    this._adoptContent()
    this._patch()
    if (!this._wrapper!.matches(':popover-open')) this._wrapper!.showPopover()
    this._observer?.disconnect()
    this._observer = new MutationObserver(() => this._adoptContent())
    this._observer.observe(this, { childList: true })
  }
  disconnectedCallback() { this._observer?.disconnect() }
  attributeChangedCallback() { this._patch() }

  addToast(options: UmToastOptions): UmToast {
    this._ensureWrapper()
    const toast = document.createElement('um-toast') as UmToast
    for (const key of ['title', 'description', 'color', 'variant', 'duration'] as const) {
      const value = options[key]
      if (value !== undefined) toast.setAttribute(key, String(value))
    }
    toast.toggleAttribute('closeable', options.closeable !== false)
    this._wrapper!.append(toast)
    return toast
  }

  private _ensureWrapper() {
    if (this._wrapper) return
    this._wrapper = document.createElement('div')
    this._wrapper.className = 'toast-region'
    this._wrapper.popover = 'manual'
    this._wrapper.setAttribute('role', 'region')
    this._wrapper.setAttribute('aria-live', 'polite')
    this._wrapper.append(...this.childNodes)
    this.replaceChildren(this._wrapper)
    this._patch()
  }
  private _adoptContent() {
    this._wrapper!.append(...[...this.childNodes].filter(node => node !== this._wrapper))
  }
  private _patch() {
    if (!this._wrapper) return
    this._wrapper.dataset.placement = (this.getAttribute('placement') ?? 'bottom-right') as ToastPlacement
    this._wrapper.setAttribute('aria-label', this.getAttribute('label') || 'Notifications')
  }
}

export class UmToast extends HTMLElement {
  static observedAttributes = ['color', 'variant', 'title', 'description', 'closeable', 'duration', 'exiting']
  private _timer = new ToastTimer(() => this.dismiss('timeout'))
  private _cleanup: (() => void) | undefined
  private _duration: number | undefined
  private _el: HTMLDivElement | undefined
  private _title: HTMLDivElement | undefined
  private _description: HTMLDivElement | undefined
  private _close: HTMLButtonElement | undefined
  private _previousFocus: HTMLElement | undefined

  connectedCallback() {
    if (!this._el) this._build()
    this._cleanup?.()
    this._cleanup = bindToastTimer(this._el!, this._timer)
    this._patch()
    this._resetProgress()
  }
  disconnectedCallback() { this._cleanup?.(); this._cleanup = undefined }
  attributeChangedCallback() { if (this._el) this._patch() }

  /** Dispatch a cancelable request; an uncanceled request removes this toast. */
  dismiss(reason: 'close' | 'timeout' = 'close') {
    this._timer.stop()
    const restoreFocus = this.contains(document.activeElement)
    const event = new CustomEvent('um-dismiss', { detail: { reason }, bubbles: true, composed: true, cancelable: true })
    if (!this.dispatchEvent(event)) return
    const next = this.parentElement?.querySelector<HTMLButtonElement>('um-toast:not(:focus-within) .toast-close')
    this.remove()
    if (restoreFocus) {
      if (next?.isConnected) next.focus()
      else if (this._previousFocus?.isConnected) this._previousFocus.focus()
    }
  }

  private _build() {
    this._el = document.createElement('div')
    this._el.className = 'toast'
    this._el.setAttribute('role', 'alert')
    const body = document.createElement('div')
    body.className = 'toast-body'
    this._title = document.createElement('div')
    this._title.className = 'toast-title'
    this._description = document.createElement('div')
    this._description.className = 'toast-description'
    body.append(this._title, this._description)
    this._el.append(body)
    this._el.addEventListener('focusin', event => {
      if (event.relatedTarget instanceof HTMLElement && !this.contains(event.relatedTarget)) this._previousFocus = event.relatedTarget
    })
    this.replaceChildren(this._el)
  }
  private _patch() {
    const el = this._el!
    for (const key of ['color', 'variant']) {
      const value = this.getAttribute(key)
      if (value) el.setAttribute(`data-${key}`, value)
      else el.removeAttribute(`data-${key}`)
    }
    if (this.hasAttribute('exiting')) el.dataset.exiting = 'true'
    else delete el.dataset.exiting
    this._title!.textContent = this.getAttribute('title') ?? ''
    this._title!.hidden = !this._title!.textContent
    this._description!.textContent = this.getAttribute('description') ?? ''
    this._description!.hidden = !this._description!.textContent
    if (this.hasAttribute('closeable')) {
      if (!this._close) {
        this._close = document.createElement('button')
        this._close.type = 'button'
        this._close.className = 'toast-close'
        this._close.setAttribute('aria-label', 'Dismiss')
        const icon = createXIcon()
        icon.setAttribute('width', '1em')
        icon.setAttribute('height', '1em')
        icon.setAttribute('aria-hidden', 'true')
        this._close.append(icon)
        this._close.addEventListener('click', () => this.dismiss())
      }
      if (this._close.parentNode !== el) el.append(this._close)
    } else this._close?.remove()
    const value = Number(this.getAttribute('duration') ?? 5000)
    const duration = Number.isFinite(value) && value > 0 ? value : 0
    if (this._duration !== duration) {
      this._duration = duration
      this._timer.start(duration)
      this._resetProgress()
    }
  }
  private _resetProgress() {
    this._el!.querySelector('.toast-progress')?.remove()
    if (!this._duration || this._timer.remainingTime <= 0) return
    const progress = document.createElement('div')
    progress.className = 'toast-progress'
    progress.setAttribute('aria-hidden', 'true')
    progress.style.setProperty('--toast-duration', `${this._duration}ms`)
    progress.style.setProperty('--toast-delay', `${this._timer.remainingTime - this._duration}ms`)
    this._el!.append(progress)
  }
}
