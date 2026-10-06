import '@umstack/core/css/empty-state'

let nextEmptyStateId = 0

/** Slots: icon (decorative), title, description, action; unassigned children are actions. */
export class UmEmptyState extends HTMLElement {
  static observedAttributes = ['title', 'description', 'size', 'variant', 'heading-level', 'shadow', 'disable-animation']

  private root: HTMLElement | undefined
  private icon = document.createElement('div')
  private body = document.createElement('div')
  private titleElement: HTMLElement = document.createElement('h3')
  private descriptionElement = document.createElement('p')
  private actions = document.createElement('div')
  private titleText = document.createTextNode('')
  private descriptionText = document.createTextNode('')
  private observer: MutationObserver | undefined

  connectedCallback() {
    if (!this.root) {
      const id = `um-empty-state-${++nextEmptyStateId}`
      this.root = document.createElement('section')
      this.root.className = 'empty-state'
      this.icon.className = 'empty-state-icon'
      this.icon.setAttribute('aria-hidden', 'true')
      this.body.className = 'empty-state-body'
      this.titleElement.className = 'empty-state-title'
      this.titleElement.id = `${id}-title`
      this.titleElement.append(this.titleText)
      this.descriptionElement.className = 'empty-state-description'
      this.descriptionElement.id = `${id}-description`
      this.descriptionElement.append(this.descriptionText)
      this.actions.className = 'empty-state-actions'
      this.body.append(this.titleElement, this.descriptionElement)
      this.root.append(this.icon, this.body, this.actions)
      this.append(this.root)
    }
    this.observer?.disconnect()
    this.observer = new MutationObserver(() => this.patch())
    this.observer.observe(this, {
      subtree: true, childList: true, characterData: true,
      attributes: true, attributeFilter: ['slot'],
    })
    this.patch()
  }

  disconnectedCallback() { this.observer?.disconnect() }
  attributeChangedCallback() { if (this.isConnected && this.root) this.patch() }

  private patch() {
    const nodes = [...this.childNodes, ...this.icon.childNodes, ...this.titleElement.childNodes,
      ...this.descriptionElement.childNodes, ...this.actions.childNodes]
    for (const node of nodes) {
      if (node === this.root || node === this.titleText || node === this.descriptionText) continue
      const slot = node instanceof Element ? node.getAttribute('slot') : null
      const target = slot === 'icon' ? this.icon : slot === 'title' ? this.titleElement
        : slot === 'description' ? this.descriptionElement : this.actions
      if (node.parentNode !== target) target.append(node)
    }

    const heading = this.getAttribute('heading-level') ?? '3'
    const tagName = /^[1-6]$/.test(heading) ? `h${heading}` : 'h3'
    if (this.titleElement.localName !== tagName) {
      const title = document.createElement(tagName)
      title.className = 'empty-state-title'
      title.id = this.titleElement.id
      title.append(...this.titleElement.childNodes)
      this.titleElement.replaceWith(title)
      this.titleElement = title
    }
    const title = this.titleElement.childNodes.length > 1 ? '' : this.getAttribute('title') ?? ''
    const description = this.descriptionElement.childNodes.length > 1 ? '' : this.getAttribute('description') ?? ''
    if (this.titleText.data !== title) this.titleText.data = title
    if (this.descriptionText.data !== description) this.descriptionText.data = description
    this.titleElement.hidden = !this.hasContent(this.titleElement)
    this.descriptionElement.hidden = !this.hasContent(this.descriptionElement)
    this.icon.hidden = !this.hasContent(this.icon)
    this.actions.hidden = !this.hasContent(this.actions)

    const root = this.root!
    root.dataset.size = this.getAttribute('size') === 'compact' ? 'compact' : 'default'
    root.dataset.variant = this.getAttribute('variant') === 'unframed' ? 'unframed' : 'framed'
    const shadow = this.getAttribute('shadow')
    if (shadow && ['none', 'sm', 'md', 'lg'].includes(shadow)) root.dataset.shadow = shadow
    else delete root.dataset.shadow
    if (this.hasAttribute('disable-animation')) root.dataset.disableAnimation = ''
    else delete root.dataset.disableAnimation
    if (!this.titleElement.hidden) root.setAttribute('aria-labelledby', this.titleElement.id)
    else root.removeAttribute('aria-labelledby')
    if (!this.descriptionElement.hidden) root.setAttribute('aria-describedby', this.descriptionElement.id)
    else root.removeAttribute('aria-describedby')
  }

  private hasContent(element: HTMLElement) {
    return element.children.length > 0 || Boolean(element.textContent?.trim())
  }
}
