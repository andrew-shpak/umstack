import { accessibilityAttributes, syncAriaAttributes } from '@umstack/core'
import '@umstack/core/css/button'
import '@umstack/core/css/ripple'
import { triggerRipple } from '@umstack/core'

/** Appearance attributes a surrounding `<um-button-group>` supplies when the button omits them. */
const GROUP_ATTRIBUTES = ['variant', 'color', 'size', 'radius'] as const
const DEFAULTS: Record<string, string> = { variant: 'solid', color: 'default', size: 'md' }

export class UmButton extends HTMLElement {
  static observedAttributes = [...accessibilityAttributes,
    'variant', 'color', 'size', 'radius', 'full-width', 'icon-only',
    'disable-animation', 'disable-ripple', 'disabled', 'loading', 'spinner-placement',
    'href', 'type', 'name', 'value', 'form', 'title', 'aria-label',
  ]

  private _slot: Node[] | null = null
  private _spinnerSlot: Node[] | null = null
  private _el: HTMLButtonElement | HTMLAnchorElement | null = null
  private _defaultSpinner: HTMLSpanElement | null = null

  connectedCallback() {
    this._captureSlot()
    this.refresh()
    syncAriaAttributes(this, this.querySelector('.btn'))
  }

  attributeChangedCallback() {
    if (this.isConnected) {
      this._captureSlot()
      this.refresh()
    }
    syncAriaAttributes(this, this.querySelector('.btn'))
  }

  /** Re-reads own and inherited group attributes; called by `<um-button-group>` when it changes. */
  refresh() {
    const isAnchor = this.hasAttribute('href')
    let el = this._el
    if (!el || (el.tagName === 'A') !== isAnchor) {
      el = this._createElement(isAnchor)
      this._el = el
    }
    this._patch(el, isAnchor)
    if (el.parentNode !== this || this.childNodes.length !== 1) this.replaceChildren(el)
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

  private _createElement(isAnchor: boolean) {
    const el = document.createElement(isAnchor ? 'a' : 'button')
    el.className = 'btn'
    ;(el as HTMLElement).addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return
      if (this._rippleDisabled()) return
      triggerRipple(el, e)
    })
    return el
  }

  private _rippleDisabled() {
    return this.hasAttribute('disable-ripple') || this.hasAttribute('disable-animation')
      || this.hasAttribute('loading') || this._isDisabled()
  }

  private _group() {
    return this.closest('um-button-group')
  }

  private _isDisabled() {
    return this.hasAttribute('disabled') || this._group()?.hasAttribute('disabled') === true
  }

  /** Own attribute, then the surrounding group's, then the reference default. */
  private _appearance(name: typeof GROUP_ATTRIBUTES[number]) {
    return this.getAttribute(name) || this._group()?.getAttribute(name) || DEFAULTS[name] || null
  }

  private _patch(el: HTMLButtonElement | HTMLAnchorElement, isAnchor: boolean) {
    const isLoading = this.hasAttribute('loading')
    const isDisabled = this._isDisabled()
    const inactive = isDisabled || isLoading

    for (const name of GROUP_ATTRIBUTES) setData(el, name, this._appearance(name))
    el.toggleAttribute('data-full-width', this.hasAttribute('full-width'))
    el.toggleAttribute('data-icon-only', this.hasAttribute('icon-only'))
    el.toggleAttribute('data-disable-animation', this.hasAttribute('disable-animation'))
    setData(el, 'loading', isLoading ? 'true' : null)
    setAttr(el, 'aria-busy', isLoading ? 'true' : null)
    setAttr(el, 'title', this.getAttribute('title'))
    setAttr(el, 'aria-label', this.getAttribute('aria-label'))

    if (isAnchor) {
      // Disabled and pending links lose their destination so no activation path can navigate.
      setAttr(el, 'href', inactive ? null : this.getAttribute('href'))
      setAttr(el, 'aria-disabled', inactive ? 'true' : null)
      setAttr(el, 'tabindex', inactive ? '-1' : null)
    } else {
      const button = el as HTMLButtonElement
      // Match the reference (React Aria) default: only explicit submit/reset buttons act on forms.
      const type = this.getAttribute('type')
      button.type = type === 'submit' || type === 'reset' ? type : 'button'
      setAttr(button, 'name', this.getAttribute('name'))
      setAttr(button, 'value', this.getAttribute('value'))
      setAttr(button, 'form', this.getAttribute('form'))
      button.disabled = inactive
    }

    this._patchContent(el, isLoading)
  }

  private _patchContent(el: HTMLElement, isLoading: boolean) {
    const placement = this.getAttribute('spinner-placement') === 'end' ? 'end' : 'start'
    const spinner = isLoading ? this._spinnerNodes() : []
    const content = this._slot ?? []
    const next = placement === 'start' ? [...spinner, ...content] : [...content, ...spinner]
    // Ripples are transient children owned by triggerRipple; keep them across patches.
    const ripples = Array.from(el.children).filter((n) => n.classList.contains('ripple'))
    const current = Array.from(el.childNodes).filter((n) => !ripples.includes(n as Element))
    if (current.length === next.length && current.every((n, i) => n === next[i])) return
    el.replaceChildren(...next, ...ripples)
  }

  private _spinnerNodes(): Node[] {
    if (this._spinnerSlot) return this._spinnerSlot
    if (!this._defaultSpinner) {
      this._defaultSpinner = document.createElement('span')
      this._defaultSpinner.className = 'btn-spinner'
      this._defaultSpinner.setAttribute('aria-hidden', 'true')
    }
    return [this._defaultSpinner]
  }
}

function setAttr(el: Element, name: string, value: string | null) {
  if (value == null) el.removeAttribute(name)
  else if (el.getAttribute(name) !== value) el.setAttribute(name, value)
}

function setData(el: HTMLElement, name: string, value: string | null) {
  if (value == null) delete el.dataset[name]
  else el.dataset[name] = value
}
