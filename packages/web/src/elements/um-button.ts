import '@umstack/core/css/button'
import '@umstack/core/css/ripple'
import { triggerRipple } from '@umstack/core'

const CLOSE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`

export class UmButton extends HTMLElement {
  static observedAttributes = [
    'variant', 'color', 'size', 'radius', 'full-width', 'icon-only',
    'disable-animation', 'disable-ripple', 'disabled', 'loading', 'spinner-placement',
    'href', 'type', 'name', 'value', 'form', 'title',
  ]

  private _slot: Node[] | null = null
  private _spinnerSlot: Node[] | null = null

  connectedCallback() {
    this._captureSlot()
    this._render()
  }

  attributeChangedCallback() {
    if (this.isConnected) {
      this._captureSlot()
      this._render()
    }
  }

  private _captureSlot() {
    if (this._slot !== null) return
    const content: Node[] = []
    const spinner: Node[] = []
    for (const n of Array.from(this.childNodes)) {
      if (n instanceof HTMLElement) {
        if (n.classList.contains('btn') || n.classList.contains('btn-spinner')) continue
        if (n.getAttribute('slot') === 'spinner') {
          spinner.push(n)
          continue
        }
      }
      content.push(n)
    }
    this._slot = content
    this._spinnerSlot = spinner.length > 0 ? spinner : null
  }

  private _render() {
    const href = this.getAttribute('href')
    const isAnchor = href != null
    const isDisabled = this.hasAttribute('disabled')
    const isLoading = this.hasAttribute('loading')
    const spinnerPlacement = this.getAttribute('spinner-placement') || 'start'
    const disableRipple = this.hasAttribute('disable-ripple') || this.hasAttribute('disable-animation')

    const tag = isAnchor ? 'a' : 'button'
    const el = document.createElement(tag)
    el.className = 'btn'

    // Data attributes with defaults
    el.dataset.variant = this.getAttribute('variant') || 'flat'
    el.dataset.color = this.getAttribute('color') || 'default'
    el.dataset.size = this.getAttribute('size') || 'md'

    const radius = this.getAttribute('radius')
    if (radius) el.dataset.radius = radius

    if (this.hasAttribute('full-width')) el.dataset.fullWidth = ''
    if (this.hasAttribute('icon-only')) el.dataset.iconOnly = ''
    if (this.hasAttribute('disable-animation')) el.dataset.disableAnimation = ''

    // Loading state
    if (isLoading) {
      el.dataset.loading = 'true'
      el.setAttribute('aria-busy', 'true')
      el.setAttribute('disabled', '')
    }

    // Disabled state
    if (isDisabled && !isLoading) {
      if (isAnchor) {
        el.setAttribute('aria-disabled', 'true')
        el.setAttribute('tabindex', '-1')
      } else {
        ;(el as HTMLButtonElement).disabled = true
      }
    }

    // Anchor-specific attributes
    if (isAnchor) {
      ;(el as HTMLAnchorElement).href = href!
    } else {
      // Button-specific attributes
      const type = this.getAttribute('type')
      if (type) (el as HTMLButtonElement).type = type as 'submit' | 'reset' | 'button'

      const name = this.getAttribute('name')
      if (name) (el as HTMLButtonElement).name = name

      const value = this.getAttribute('value')
      if (value) (el as HTMLButtonElement).value = value

      const form = this.getAttribute('form')
      if (form) el.setAttribute('form', form)

      if (isDisabled || isLoading) {
        ;(el as HTMLButtonElement).disabled = true
      }
    }

    const titleAttr = this.getAttribute('title')
    if (titleAttr) el.title = titleAttr

    // Build content — custom spinner (slot="spinner") wins over default
    const spinnerNodes: Node[] = this._spinnerSlot
      ? this._spinnerSlot
      : [(() => {
          const s = document.createElement('span')
          s.className = 'btn-spinner'
          s.setAttribute('aria-hidden', 'true')
          return s
        })()]

    if (isLoading && spinnerPlacement === 'start') {
      for (const n of spinnerNodes) el.appendChild(n)
    }

    // Move captured slot content into the inner element
    if (this._slot) {
      for (const child of this._slot) {
        el.appendChild(child)
      }
    }

    if (isLoading && spinnerPlacement === 'end') {
      for (const n of spinnerNodes) el.appendChild(n)
    }

    if (!disableRipple && !isDisabled && !isLoading) {
      el.addEventListener('pointerdown', (e) => {
        if ((e as PointerEvent).button !== 0) return
        triggerRipple(el, e as PointerEvent)
      })
    }

    this.replaceChildren(el)
  }
}
