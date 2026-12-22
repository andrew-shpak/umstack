import '@umstack/core/css/floating-action'

export type { FloatingActionOptions, FloatingActionPlacement, SemanticColor, Size } from '@umstack/core'

const PLACEMENTS = new Set(['bottom-end', 'bottom-start', 'top-end', 'top-start'])
const COLORS = new Set(['default', 'primary', 'secondary', 'success', 'warning', 'danger'])
const SIZES = new Set(['sm', 'md', 'lg'])

function hasContent(element: HTMLElement): boolean {
  return element.children.length > 0 || Boolean(element.textContent?.trim())
}

/** Named slot: icon (decorative); unassigned children override the extended label content. */
export class UmFloatingAction extends HTMLElement {
  static observedAttributes = ['label', 'extended', 'placement', 'color', 'size', 'disabled', 'aria-label']

  private button: HTMLButtonElement | undefined
  private readonly icon = document.createElement('span')
  private readonly labelEl = document.createElement('span')
  private readonly labelText = document.createTextNode('')
  private observer: MutationObserver | undefined
  private listeners: AbortController | undefined

  connectedCallback() {
    if (!this.button) {
      this.button = document.createElement('button')
      this.button.type = 'button'
      this.button.className = 'floating-action'
      this.icon.className = 'floating-action-icon'
      this.icon.setAttribute('aria-hidden', 'true')
      this.labelEl.className = 'floating-action-label'
      this.labelEl.append(this.labelText)
      this.button.append(this.icon)
      this.append(this.button)
    } else if (this.button.parentNode !== this) {
      this.append(this.button)
    }

    this.listeners?.abort()
    this.listeners = new AbortController()
    this.addEventListener('click', (event) => {
      if (!this.hasAttribute('disabled')) return
      event.preventDefault()
      event.stopImmediatePropagation()
    }, { capture: true, signal: this.listeners.signal })

    this.observer?.disconnect()
    this.observer = new MutationObserver(() => this.patch())
    this.observer.observe(this, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['slot'],
    })
    this.patch()
  }

  disconnectedCallback() {
    this.observer?.disconnect()
    this.listeners?.abort()
  }

  attributeChangedCallback() {
    if (this.isConnected && this.button) this.patch()
  }

  private patch() {
    const button = this.button!
    const internal = new Set<Node>([button, this.icon, this.labelEl, this.labelText])
    const nodes = [...this.childNodes, ...button.childNodes, ...this.icon.childNodes, ...this.labelEl.childNodes]
    for (const node of nodes) {
      if (internal.has(node)) continue
      const slot = node instanceof Element ? node.getAttribute('slot') : null
      const target = slot === 'icon' ? this.icon : this.labelEl
      if (node.parentNode !== target) target.append(node)
    }
    this.icon.hidden = !hasContent(this.icon)

    const hasSlottedLabel = [...this.labelEl.childNodes].some(
      (node) => node !== this.labelText && (node instanceof Element || Boolean(node.textContent?.trim())),
    )
    const label = this.getAttribute('label') ?? ''
    const fallbackLabel = hasSlottedLabel ? '' : label
    if (this.labelText.data !== fallbackLabel) this.labelText.data = fallbackLabel

    const extended = this.hasAttribute('extended')
    if (extended) {
      button.dataset.extended = ''
      if (this.labelEl.parentNode !== button) button.append(this.labelEl)
      const explicitAriaLabel = this.getAttribute('aria-label')
      if (explicitAriaLabel !== null) button.setAttribute('aria-label', explicitAriaLabel)
      else button.removeAttribute('aria-label')
    } else {
      delete button.dataset.extended
      if (this.labelEl.parentNode === button) this.labelEl.remove()
      const accessibleName = this.getAttribute('aria-label') ?? label
      if (accessibleName) button.setAttribute('aria-label', accessibleName)
      else button.removeAttribute('aria-label')
    }

    const placement = this.getAttribute('placement')
    button.dataset.placement = placement && PLACEMENTS.has(placement) ? placement : 'bottom-end'

    const color = this.getAttribute('color')
    if (color && COLORS.has(color)) button.dataset.color = color
    else delete button.dataset.color

    const size = this.getAttribute('size')
    if (size && SIZES.has(size)) button.dataset.size = size
    else delete button.dataset.size

    button.disabled = this.hasAttribute('disabled')
  }
}
