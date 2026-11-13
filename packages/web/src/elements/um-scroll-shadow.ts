import { accessibilityAttributes, syncAriaAttributes } from '@umstack/core'
import '@umstack/core/css/scroll-shadow'
import { cssLength, observeScrollShadow, updateScrollShadow } from '@umstack/core'

export class UmScrollShadow extends HTMLElement {
  static observedAttributes = [...accessibilityAttributes, 'size', 'orientation', 'hide-scrollbar', 'label', 'aria-label']
  private _el: HTMLDivElement | null = null
  private _cleanup: (() => void) | undefined
  private _content: MutationObserver | undefined

  connectedCallback() {
    if (!this._el) {
      this._el = document.createElement('div')
      this._el.className = 'scroll-shadow'
      this._el.tabIndex = 0
      const content = document.createElement('div')
      content.className = 'scroll-shadow-content'
      content.append(...this.childNodes)
      this._el.append(content)
      this.replaceChildren(this._el)
    }
    const adoptContent = () => {
      const additions = [...this.childNodes].filter(node => node !== this._el)
      if (additions.length) this._el!.firstElementChild!.append(...additions)
    }
    adoptContent()
    this._cleanup?.()
    this._cleanup = observeScrollShadow(this._el, () => this.getAttribute('orientation') === 'horizontal' ? 'horizontal' : 'vertical')
    this._content?.disconnect()
    this._content = new MutationObserver(adoptContent)
    this._content.observe(this, { childList: true })
    this._patch()
    syncAriaAttributes(this, this.querySelector('.scroll-shadow'))
  }
  disconnectedCallback() { this._cleanup?.(); this._content?.disconnect() }
  attributeChangedCallback() {
    if (this._el) this._patch()
    syncAriaAttributes(this, this.querySelector('.scroll-shadow'))
  }

  private _patch() {
    const el = this._el!
    el.dataset.orientation = this.getAttribute('orientation') ?? 'vertical'
    const size = this.getAttribute('size')
    if (size) el.dataset.size = size
    else delete el.dataset.size
    if (size && !['sm', 'md', 'lg'].includes(size)) el.style.setProperty('--scroll-shadow-size', cssLength(size)!)
    else el.style.removeProperty('--scroll-shadow-size')
    el.toggleAttribute('data-hide-scrollbar', this.hasAttribute('hide-scrollbar'))
    const label = this.getAttribute('aria-label') ?? this.getAttribute('label')
    if (label) { el.setAttribute('aria-label', label); el.setAttribute('role', 'region') }
    else { el.removeAttribute('aria-label'); el.removeAttribute('role') }
    updateScrollShadow(el, el.dataset.orientation === 'horizontal' ? 'horizontal' : 'vertical')
  }
}
