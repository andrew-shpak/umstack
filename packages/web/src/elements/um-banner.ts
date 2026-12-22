import '@umstack/core/css/banner'
import { createXIcon } from '../icons.js'

export type { BannerOptions, SemanticColor } from '@umstack/core'

const COLORS = new Set(['default', 'primary', 'secondary', 'success', 'warning', 'danger'])

function hasContent(element: HTMLElement): boolean {
  return element.children.length > 0 || Boolean(element.textContent?.trim())
}

/** Named slot: actions; unassigned children form the banner content. */
export class UmBanner extends HTMLElement {
  static observedAttributes = ['label', 'color', 'dismissible', 'close-label', 'aria-label', 'aria-labelledby']

  private root: HTMLDivElement | undefined
  private readonly content = document.createElement('div')
  private readonly actions = document.createElement('div')
  private readonly closeButton = document.createElement('button')
  private dismissed = false
  private observer: MutationObserver | undefined
  private listeners: AbortController | undefined

  connectedCallback() {
    if (!this.root) {
      this.root = document.createElement('div')
      this.root.className = 'banner'
      this.root.setAttribute('role', 'region')
      this.content.className = 'banner-content'
      this.actions.className = 'banner-actions'
      this.closeButton.type = 'button'
      this.closeButton.className = 'banner-close'
      const icon = createXIcon()
      icon.setAttribute('aria-hidden', 'true')
      this.closeButton.append(icon)
      this.root.append(this.content, this.actions)
      this.append(this.root)
    } else if (this.root.parentNode !== this) {
      this.append(this.root)
    }

    this.listeners?.abort()
    this.listeners = new AbortController()
    this.closeButton.addEventListener('click', () => this.handleDismiss(), { signal: this.listeners.signal })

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
    if (this.isConnected && this.root) this.patch()
  }

  private handleDismiss() {
    if (this.dismissed || !this.root) return
    const event = new CustomEvent('um-dismiss', {
      bubbles: true,
      composed: true,
      cancelable: true,
    })
    if (!this.dispatchEvent(event)) return
    this.dismissed = true
    const active = document.activeElement
    if (active instanceof HTMLElement && this.root.contains(active)) {
      active.blur()
    }
    this.root.hidden = true
  }

  private patch() {
    const root = this.root!
    const internal = new Set<Node>([root, this.content, this.actions, this.closeButton])
    const nodes = [...this.childNodes, ...this.content.childNodes, ...this.actions.childNodes]
    for (const node of nodes) {
      if (internal.has(node)) continue
      const slot = node instanceof Element ? node.getAttribute('slot') : null
      const target = slot === 'actions' ? this.actions : this.content
      if (node.parentNode !== target) target.append(node)
    }
    this.actions.hidden = !hasContent(this.actions)

    const labelledBy = this.getAttribute('aria-labelledby')
    const explicitLabel = this.getAttribute('label') ?? this.getAttribute('aria-label')
    if (labelledBy !== null) root.setAttribute('aria-labelledby', labelledBy)
    else root.removeAttribute('aria-labelledby')
    if (explicitLabel !== null) root.setAttribute('aria-label', explicitLabel)
    else if (labelledBy === null) root.setAttribute('aria-label', 'Announcement')
    else root.removeAttribute('aria-label')

    const color = this.getAttribute('color')
    if (color && COLORS.has(color)) root.dataset.color = color
    else delete root.dataset.color

    const dismissible = this.hasAttribute('dismissible')
    if (dismissible) {
      root.dataset.dismissible = ''
      this.closeButton.setAttribute('aria-label', this.getAttribute('close-label') || 'Dismiss')
      if (this.closeButton.parentNode !== root) root.append(this.closeButton)
    } else {
      delete root.dataset.dismissible
      if (this.closeButton.parentNode === root) {
        if (document.activeElement === this.closeButton) this.closeButton.blur()
        this.closeButton.remove()
      }
    }

    root.hidden = this.dismissed
  }
}
