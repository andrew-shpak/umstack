import '@umstack/core/css/user'
import '@umstack/core/css/avatar'
import { AvatarView } from './avatar.js'

export class UmUser extends HTMLElement {
  static observedAttributes = ['name', 'description', 'avatar-src', 'avatar-name', 'avatar-alt', 'avatar-color', 'avatar-size', 'avatar-radius', 'avatar-fallback', 'focusable', 'disabled']
  private root: HTMLDivElement | undefined
  private avatar: AvatarView | undefined
  private avatarSlot = document.createElement('span')
  private nameSlot = document.createElement('span')
  private descriptionSlot = document.createElement('span')
  private extras = document.createElement('span')
  private nameText = document.createTextNode('')
  private descriptionText = document.createTextNode('')
  private events: AbortController | undefined
  connectedCallback() {
    if (!this.root) {
      this.root = document.createElement('div')
      this.root.className = 'user'
      this.avatar = new AvatarView()
      this.avatarSlot.className = 'user-avatar'
      this.avatarSlot.append(this.avatar.root)
      const body = document.createElement('div')
      body.className = 'user-body'
      this.nameSlot.className = 'user-name'
      this.descriptionSlot.className = 'user-description'
      this.extras.className = 'user-extra'
      this.nameSlot.append(this.nameText)
      this.descriptionSlot.append(this.descriptionText)
      body.append(this.nameSlot, this.descriptionSlot)
      this.root.append(this.avatarSlot, body, this.extras)
      this.append(this.root)
    }
    this.events?.abort()
    this.events = new AbortController()
    this.avatar!.connect(this.events.signal)
    const observer = new MutationObserver(() => this.patch())
    observer.observe(this, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['slot'] })
    this.events.signal.addEventListener('abort', () => observer.disconnect(), { once: true })
    this.patch()
  }
  disconnectedCallback() { this.events?.abort() }
  attributeChangedCallback() { if (this.isConnected && this.root) this.patch() }
  private patch() {
    const nodes = [...this.childNodes, ...this.avatarSlot.childNodes, ...this.nameSlot.childNodes, ...this.descriptionSlot.childNodes, ...this.extras.childNodes]
    for (const node of nodes) {
      if (node === this.root || node === this.avatar!.root || node === this.nameText || node === this.descriptionText) continue
      const slot = node instanceof Element ? node.getAttribute('slot') : null
      const target = slot === 'name' ? this.nameSlot : slot === 'description' ? this.descriptionSlot : slot === 'avatar' ? this.avatarSlot : this.extras
      if (node.parentNode !== target) target.append(node)
    }
    const name = this.nameSlot.childNodes.length > 1 ? '' : this.getAttribute('name') ?? ''
    const description = this.descriptionSlot.childNodes.length > 1 ? '' : this.getAttribute('description') ?? ''
    if (this.nameText.data !== name) this.nameText.data = name
    if (this.descriptionText.data !== description) this.descriptionText.data = description
    this.descriptionSlot.hidden = !this.descriptionSlot.textContent && this.descriptionSlot.children.length === 0
    const disabled = this.hasAttribute('disabled')
    if (this.hasAttribute('focusable') && !disabled) this.root!.tabIndex = 0
    else this.root!.removeAttribute('tabindex')
    if (disabled) this.root!.setAttribute('aria-disabled', 'true')
    else this.root!.removeAttribute('aria-disabled')
    this.avatar!.root.hidden = this.avatarSlot.children.length > 1
    const alt = this.getAttribute('avatar-alt') ?? undefined
    this.avatar!.update({ src: this.avatar!.root.hidden ? undefined : this.getAttribute('avatar-src') ?? undefined, name: this.getAttribute('avatar-name') ?? this.nameSlot.textContent ?? '', alt,
      decorative: alt === undefined, color: this.getAttribute('avatar-color') ?? undefined, size: this.getAttribute('avatar-size') ?? 'sm', radius: this.getAttribute('avatar-radius') ?? undefined,
      fallback: this.getAttribute('avatar-fallback') ?? undefined, disabled,
      onLoad: () => this.dispatchEvent(new CustomEvent('um-avatar-load', { bubbles: true, composed: true })),
      onError: () => this.dispatchEvent(new CustomEvent('um-avatar-error', { bubbles: true, composed: true })),
    })
  }
}
