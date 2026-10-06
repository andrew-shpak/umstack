import '@umstack/core/css/nav-link'

/** Slots: icon (decorative), start, end; unassigned children form the label. */
export class UmNavLink extends HTMLElement {
  static observedAttributes = ['href', 'active', 'disabled', 'title', 'aria-label', 'size', 'disable-animation']

  private anchor: HTMLAnchorElement | undefined
  private icon = document.createElement('span')
  private start = document.createElement('span')
  private label = document.createElement('span')
  private end = document.createElement('span')
  private observer: MutationObserver | undefined
  private listeners: AbortController | undefined

  connectedCallback() {
    if (!this.anchor) {
      this.anchor = document.createElement('a')
      this.anchor.className = 'nav-link'
      this.icon.className = 'nav-link-icon'
      this.icon.setAttribute('aria-hidden', 'true')
      this.start.className = 'nav-link-start'
      this.label.className = 'nav-link-label'
      this.end.className = 'nav-link-end'
      this.anchor.append(this.icon, this.start, this.label, this.end)
      this.append(this.anchor)
    }

    this.listeners?.abort()
    this.listeners = new AbortController()
    const guardActivation = (event: Event) => {
      if (!this.hasAttribute('disabled')) return
      event.preventDefault()
      event.stopImmediatePropagation()
    }
    for (const type of ['click', 'auxclick']) {
      this.anchor.addEventListener(type, guardActivation, { capture: true, signal: this.listeners.signal })
    }
    this.anchor.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') guardActivation(event)
    }, { capture: true, signal: this.listeners.signal })

    this.observer?.disconnect()
    this.observer = new MutationObserver(() => this.patch())
    this.observer.observe(this, {
      subtree: true, childList: true, characterData: true,
      attributes: true, attributeFilter: ['slot'],
    })
    this.patch()
  }

  disconnectedCallback() {
    this.observer?.disconnect()
    this.listeners?.abort()
  }

  attributeChangedCallback() {
    if (this.isConnected && this.anchor) this.patch()
  }

  private patch() {
    const anchor = this.anchor!
    const containers: Node[] = [anchor, this.icon, this.start, this.label, this.end]
    const nodes = [...this.childNodes, ...anchor.childNodes, ...this.icon.childNodes,
      ...this.start.childNodes, ...this.label.childNodes, ...this.end.childNodes]
    for (const node of nodes) {
      if (containers.includes(node)) continue
      const slot = node instanceof Element ? node.getAttribute('slot') : null
      const target = slot === 'icon' ? this.icon : slot === 'start' ? this.start
        : slot === 'end' ? this.end : this.label
      if (node.parentNode !== target) target.append(node)
    }
    for (const slot of [this.icon, this.start, this.end]) {
      slot.hidden = !slot.children.length && !slot.textContent?.trim()
    }

    const active = this.hasAttribute('active')
    const disabled = this.hasAttribute('disabled')
    if (active) {
      anchor.dataset.active = 'true'
      anchor.setAttribute('aria-current', 'page')
    } else {
      delete anchor.dataset.active
      anchor.removeAttribute('aria-current')
    }
    if (disabled) {
      anchor.dataset.disabled = 'true'
      anchor.setAttribute('aria-disabled', 'true')
      anchor.tabIndex = -1
      anchor.removeAttribute('href')
    } else {
      delete anchor.dataset.disabled
      anchor.removeAttribute('aria-disabled')
      anchor.removeAttribute('tabindex')
      const href = this.getAttribute('href')
      if (href !== null) anchor.setAttribute('href', href)
      else anchor.removeAttribute('href')
    }
    for (const attribute of ['title', 'aria-label']) {
      const value = this.getAttribute(attribute)
      if (value !== null) anchor.setAttribute(attribute, value)
      else anchor.removeAttribute(attribute)
    }
    const size = this.getAttribute('size')
    if (size && ['sm', 'md', 'lg'].includes(size)) anchor.dataset.size = size
    else delete anchor.dataset.size
    if (this.hasAttribute('disable-animation')) anchor.dataset.disableAnimation = ''
    else delete anchor.dataset.disableAnimation
  }
}
