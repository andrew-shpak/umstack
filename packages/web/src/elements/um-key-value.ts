import '@umstack/core/css/key-value'

export type { KeyValueItemOptions, KeyValueOptions, Orientation } from '@umstack/core'

/**
 * Renders `<dl class="key-value">` with `<div class="key-value-item">` wrappers (each owning
 * `<dt class="key-value-label">` and `<dd class="key-value-value">`) directly inside `<dl>`,
 * while hiding the declarative `<um-key-value-item>` hosts. Custom elements are invalid direct
 * children of `<dl>`, whereas `<div>` name-value groups keep the description-list accessibility
 * tree and `:not(:last-child)` divider styles valid.
 */
export class UmKeyValue extends HTMLElement {
  static observedAttributes = ['orientation', 'divided']

  private list: HTMLDListElement | undefined
  private observer: MutationObserver | undefined
  private syncing = false

  connectedCallback() {
    if (!this.list) {
      this.list = document.createElement('dl')
      this.list.className = 'key-value'
      this.append(this.list)
    } else if (this.list.parentNode !== this) {
      this.append(this.list)
    }
    this.observer?.disconnect()
    this.observer = new MutationObserver(() => this.sync())
    this.observer.observe(this, { childList: true })
    this.sync()
  }

  disconnectedCallback() {
    this.observer?.disconnect()
  }

  attributeChangedCallback() {
    if (this.isConnected && this.list) this.sync()
  }

  refresh() {
    if (this.isConnected && this.list) this.sync()
  }

  private sync() {
    const list = this.list
    if (!list || this.syncing) return
    this.syncing = true
    try {
      list.dataset.orientation = this.getAttribute('orientation') === 'vertical' ? 'vertical' : 'horizontal'
      if (this.hasAttribute('divided')) list.dataset.divided = ''
      else delete list.dataset.divided

      const items = [...this.children].filter((child): child is UmKeyValueItem => child instanceof UmKeyValueItem)
      const desired: HTMLDivElement[] = []
      for (const item of items) {
        item.hidden = true
        desired.push(item.syncEntry())
      }
      const desiredSet = new Set<Node>(desired)
      for (const child of [...list.childNodes]) {
        if (!desiredSet.has(child)) child.remove()
      }
      for (let index = 0; index < desired.length; index++) {
        const entry = desired[index]!
        const current = list.children[index]
        if (current !== entry) list.insertBefore(entry, current ?? null)
      }
    } finally {
      this.syncing = false
    }
  }
}

export class UmKeyValueItem extends HTMLElement {
  static observedAttributes = ['label']

  private entry: HTMLDivElement | undefined
  private readonly term = document.createElement('dt')
  private readonly termText = document.createTextNode('')
  private readonly value = document.createElement('dd')
  private observer: MutationObserver | undefined

  connectedCallback() {
    this.ensureEntry()
    this.observer?.disconnect()
    this.observer = new MutationObserver(() => {
      this.syncEntry()
      this.owner()?.refresh()
    })
    this.observer.observe(this, { childList: true, subtree: true, characterData: true })
    this.syncEntry()
    this.owner()?.refresh()
  }

  disconnectedCallback() {
    this.observer?.disconnect()
  }

  attributeChangedCallback() {
    if (this.entry) {
      this.syncEntry()
      this.owner()?.refresh()
    }
  }

  private owner(): UmKeyValue | undefined {
    return this.parentElement instanceof UmKeyValue ? this.parentElement : undefined
  }

  private ensureEntry(): HTMLDivElement {
    if (!this.entry) {
      this.entry = document.createElement('div')
      this.entry.className = 'key-value-item'
      this.term.className = 'key-value-label'
      this.term.append(this.termText)
      this.value.className = 'key-value-value'
      this.entry.append(this.term, this.value)
    }
    return this.entry
  }

  syncEntry(): HTMLDivElement {
    const entry = this.ensureEntry()
    for (const node of [...this.childNodes]) {
      this.value.append(node)
    }
    const label = this.getAttribute('label') ?? ''
    if (this.termText.data !== label) this.termText.data = label
    return entry
  }
}
