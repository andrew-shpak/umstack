import '@umstack/core/css/timeline'

export type { SemanticColor, TimelineItemOptions } from '@umstack/core'

const COLORS = new Set(['default', 'primary', 'secondary', 'success', 'warning', 'danger'])

function hasContent(element: HTMLElement): boolean {
  return element.children.length > 0 || Boolean(element.textContent?.trim())
}

/**
 * Renders `<ol class="timeline" role="list">` with each item's `<li class="timeline-item">`
 * directly inside the list while hiding the declarative `<um-timeline-item>` host elements.
 * Keeping custom-element hosts out of `<ol>` preserves a valid list accessibility tree and
 * lets `:last-child` selectors style the final step connector natively.
 */
export class UmTimeline extends HTMLElement {
  static observedAttributes = ['label', 'aria-label', 'aria-labelledby']

  private list: HTMLOListElement | undefined
  private observer: MutationObserver | undefined
  private syncing = false

  connectedCallback() {
    if (!this.list) {
      this.list = document.createElement('ol')
      this.list.className = 'timeline'
      this.list.setAttribute('role', 'list')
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
      const labelledBy = this.getAttribute('aria-labelledby')
      const explicitLabel = this.getAttribute('label') ?? this.getAttribute('aria-label')
      if (labelledBy !== null) list.setAttribute('aria-labelledby', labelledBy)
      else list.removeAttribute('aria-labelledby')
      if (explicitLabel !== null) list.setAttribute('aria-label', explicitLabel)
      else if (labelledBy === null) list.setAttribute('aria-label', 'Timeline')
      else list.removeAttribute('aria-label')

      const items = [...this.children].filter((child): child is UmTimelineItem => child instanceof UmTimelineItem)
      const desired: HTMLLIElement[] = []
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

export class UmTimelineItem extends HTMLElement {
  static observedAttributes = ['title', 'time', 'date-time', 'color', 'current']

  private entry: HTMLLIElement | undefined
  private readonly marker = document.createElement('span')
  private readonly titleEl = document.createElement('p')
  private readonly titleText = document.createTextNode('')
  private readonly timeEl = document.createElement('time')
  private readonly timeText = document.createTextNode('')
  private readonly contentEl = document.createElement('div')
  private observer: MutationObserver | undefined
  private contentObserver: MutationObserver | undefined

  connectedCallback() {
    this.ensureEntry()
    this.observer?.disconnect()
    this.observer = new MutationObserver(() => {
      this.syncEntry()
      this.owner()?.refresh()
    })
    this.observer.observe(this, { childList: true, subtree: true, characterData: true })
    this.contentObserver?.disconnect()
    this.contentObserver = new MutationObserver(() => this.syncContentVisibility())
    this.contentObserver.observe(this.contentEl, { childList: true, subtree: true, characterData: true })
    this.syncEntry()
    this.owner()?.refresh()
  }

  disconnectedCallback() {
    this.observer?.disconnect()
    this.contentObserver?.disconnect()
  }

  attributeChangedCallback() {
    if (this.entry) {
      this.syncEntry()
      this.owner()?.refresh()
    }
  }

  private owner(): UmTimeline | undefined {
    return this.parentElement instanceof UmTimeline ? this.parentElement : undefined
  }

  private ensureEntry(): HTMLLIElement {
    if (!this.entry) {
      this.entry = document.createElement('li')
      this.entry.className = 'timeline-item'
      this.marker.className = 'timeline-marker'
      this.marker.setAttribute('aria-hidden', 'true')
      this.titleEl.className = 'timeline-title'
      this.titleEl.append(this.titleText)
      this.timeEl.className = 'timeline-time'
      this.timeEl.append(this.timeText)
      this.contentEl.className = 'timeline-content'
      this.entry.append(this.marker, this.titleEl)
    }
    return this.entry
  }

  syncEntry(): HTMLLIElement {
    const entry = this.ensureEntry()
    for (const node of [...this.childNodes]) {
      this.contentEl.append(node)
    }

    const title = this.getAttribute('title') ?? ''
    if (this.titleText.data !== title) this.titleText.data = title

    const time = this.getAttribute('time')
    if (time) {
      if (this.timeText.data !== time) this.timeText.data = time
      const dateTime = this.getAttribute('date-time')
      if (dateTime !== null) this.timeEl.setAttribute('datetime', dateTime)
      else this.timeEl.removeAttribute('datetime')
      if (this.timeEl.parentNode !== entry) this.titleEl.after(this.timeEl)
    } else if (this.timeEl.parentNode === entry) {
      this.timeEl.remove()
    }

    const color = this.getAttribute('color')
    if (color && COLORS.has(color)) entry.dataset.color = color
    else delete entry.dataset.color

    if (this.hasAttribute('current')) entry.setAttribute('aria-current', 'step')
    else entry.removeAttribute('aria-current')

    this.syncContentVisibility()
    return entry
  }

  private syncContentVisibility() {
    const entry = this.entry
    if (!entry) return
    if (hasContent(this.contentEl)) {
      if (this.contentEl.parentNode !== entry) entry.append(this.contentEl)
    } else if (this.contentEl.parentNode === entry) {
      this.contentEl.remove()
    }
  }
}
