import '@umstack/core/css/avatar'
import { AvatarGroupController } from '@umstack/core'
import { AvatarView } from './avatar.js'

export class UmAvatar extends HTMLElement {
  static observedAttributes = ['src', 'alt', 'name', 'color', 'size', 'radius', 'bordered', 'disabled', 'focusable', 'decorative', 'disable-animation', 'fallback']
  private view: AvatarView | undefined
  private events: AbortController | undefined
  private slots = new Map<string, HTMLElement>()
  private activeSlot: Node | null = null
  connectedCallback() {
    if (!this.view) { this.view = new AvatarView(); this.append(this.view.root) }
    this.events?.abort()
    this.events = new AbortController()
    this.view.connect(this.events.signal)
    const observer = new MutationObserver(() => this.patch())
    observer.observe(this, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['slot'] })
    this.events.signal.addEventListener('abort', () => observer.disconnect(), { once: true })
    this.patch()
  }
  disconnectedCallback() { this.events?.abort() }
  attributeChangedCallback() { if (this.isConnected && this.view) this.patch() }
  private patch() {
    for (const [slot, node] of this.slots) {
      if (node === this.activeSlot && !this.contains(node)) this.slots.delete(slot)
      else if (node.slot !== slot) {
        this.slots.delete(slot)
        if (node.slot === 'fallback' || node.slot === 'icon') this.slots.set(node.slot, node)
      }
    }
    for (const child of [...this.children]) {
      if (child === this.view!.root || !(child instanceof HTMLElement)) continue
      const slot = child.getAttribute('slot')
      if (slot === 'fallback' || slot === 'icon') { this.slots.set(slot, child); child.remove() }
    }
    this.view!.update({
      src: this.getAttribute('src') ?? undefined, alt: this.getAttribute('alt') ?? undefined, name: this.getAttribute('name') ?? undefined,
      color: this.getAttribute('color') ?? undefined, size: this.getAttribute('size') ?? undefined, radius: this.getAttribute('radius') ?? undefined,
      bordered: this.hasAttribute('bordered'), disabled: this.hasAttribute('disabled'), focusable: this.hasAttribute('focusable'),
      decorative: this.hasAttribute('decorative'), disableAnimation: this.hasAttribute('disable-animation'),
      fallback: this.slots.get('fallback') ?? this.getAttribute('fallback') ?? undefined, icon: this.slots.get('icon'),
      onLoad: () => this.dispatchEvent(new CustomEvent('um-load', { bubbles: true, composed: true })),
      onError: () => this.dispatchEvent(new CustomEvent('um-error', { bubbles: true, composed: true })),
    })
    this.activeSlot = this.view!.fallback.firstChild
  }
}

export class UmAvatarGroup extends HTMLElement {
  static observedAttributes = ['max', 'total', 'label', 'grid']
  private root: HTMLDivElement | undefined
  private count: HTMLSpanElement | undefined
  private controller: AvatarGroupController | undefined
  private events: AbortController | undefined
  connectedCallback() {
    if (!this.root) {
      this.root = document.createElement('div')
      this.root.className = 'avatar-group'
      this.root.setAttribute('role', 'group')
      this.count = document.createElement('span')
      this.count.className = 'avatar avatar-count'
      this.count.setAttribute('role', 'img')
      this.root.append(this.count)
      this.controller = new AvatarGroupController(this.root, this.count)
      this.append(this.root)
    }
    this.events?.abort()
    this.events = new AbortController()
    this.controller!.connect(this.events.signal)
    const adopt = () => {
      for (const node of [...this.childNodes]) if (node !== this.root) this.root!.insertBefore(node, this.count!)
      this.patch()
    }
    const observer = new MutationObserver(adopt)
    observer.observe(this, { childList: true })
    this.events.signal.addEventListener('abort', () => observer.disconnect(), { once: true })
    adopt()
  }
  disconnectedCallback() { this.events?.abort() }
  attributeChangedCallback() { if (this.isConnected && this.root) this.patch() }
  private patch() {
    this.root!.setAttribute('aria-label', this.getAttribute('label') ?? 'Avatars')
    this.root!.toggleAttribute('data-grid', this.hasAttribute('grid'))
    this.controller!.update({ max: this.hasAttribute('max') ? Number(this.getAttribute('max')) : undefined, total: this.hasAttribute('total') ? Number(this.getAttribute('total')) : undefined })
  }
}
