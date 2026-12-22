import '@umstack/core/css/sidebar-nav'

export type { SidebarNavGroupOptions, SidebarNavOptions } from '@umstack/core'

export class UmSidebarNav extends HTMLElement {
  static observedAttributes = ['label', 'aria-label', 'aria-labelledby']

  private nav: HTMLElement | undefined
  private observer: MutationObserver | undefined

  connectedCallback() {
    if (!this.nav) {
      this.nav = document.createElement('nav')
      this.nav.className = 'sidebar-nav'
      this.append(this.nav)
    } else if (this.nav.parentNode !== this) {
      this.append(this.nav)
    }
    this.observer?.disconnect()
    this.observer = new MutationObserver(() => this.adopt())
    this.observer.observe(this, { childList: true })
    this.adopt()
    this.patch()
  }

  disconnectedCallback() {
    this.observer?.disconnect()
  }

  attributeChangedCallback() {
    if (this.isConnected && this.nav) this.patch()
  }

  private adopt() {
    const nav = this.nav
    if (!nav) return
    for (const node of [...this.childNodes]) {
      if (node !== nav) nav.append(node)
    }
  }

  private patch() {
    const nav = this.nav!
    const labelledBy = this.getAttribute('aria-labelledby')
    const explicitLabel = this.getAttribute('label') ?? this.getAttribute('aria-label')
    if (labelledBy !== null) nav.setAttribute('aria-labelledby', labelledBy)
    else nav.removeAttribute('aria-labelledby')
    if (explicitLabel !== null) nav.setAttribute('aria-label', explicitLabel)
    else if (labelledBy === null) nav.setAttribute('aria-label', 'Navigation')
    else nav.removeAttribute('aria-label')
  }
}

export class UmSidebarNavGroup extends HTMLElement {
  static observedAttributes = ['title', 'default-open']

  private details: HTMLDetailsElement | undefined
  private readonly summary = document.createElement('summary')
  private readonly titleText = document.createTextNode('')
  private readonly items = document.createElement('div')
  private observer: MutationObserver | undefined

  get open(): boolean {
    return this.details ? this.details.open : this.hasAttribute('default-open')
  }

  set open(value: boolean) {
    if (this.details) this.details.open = value
  }

  connectedCallback() {
    if (!this.details) {
      this.details = document.createElement('details')
      this.details.className = 'sidebar-nav-group'
      this.summary.className = 'sidebar-nav-title'
      this.summary.append(this.titleText)
      this.items.className = 'sidebar-nav-items'
      this.details.append(this.summary, this.items)
      this.details.open = this.hasAttribute('default-open')
      this.append(this.details)
    } else if (this.details.parentNode !== this) {
      this.append(this.details)
    }
    this.observer?.disconnect()
    this.observer = new MutationObserver(() => this.adopt())
    this.observer.observe(this, { childList: true })
    this.adopt()
    this.patch()
  }

  disconnectedCallback() {
    this.observer?.disconnect()
  }

  attributeChangedCallback(name: string) {
    if (!this.isConnected || !this.details) return
    if (name === 'title') this.patch()
  }

  private adopt() {
    const details = this.details
    if (!details) return
    for (const node of [...this.childNodes]) {
      if (node !== details) this.items.append(node)
    }
  }

  private patch() {
    const title = this.getAttribute('title') ?? ''
    if (this.titleText.data !== title) this.titleText.data = title
  }
}
