import '@umstack/core/css/accordion'

const SVG_NS = 'http://www.w3.org/2000/svg'

export class UmAccordion extends HTMLElement {
  static observedAttributes = [
    'variant', 'selection-mode', 'show-divider', 'compact', 'disable-animation',
  ]

  private _el: HTMLElement | null = null
  private readonly _onToggle = (event: Event) => this._handleToggle(event)
  private readonly _onKeyDown = (event: KeyboardEvent) => this._handleKeyDown(event)

  connectedCallback() {
    if (!this._el) this._buildDom()
    // `toggle` does not bubble, so it is observed in the capture phase.
    this._el!.addEventListener('toggle', this._onToggle, true)
    this._el!.addEventListener('keydown', this._onKeyDown)
  }

  disconnectedCallback() {
    this._el?.removeEventListener('toggle', this._onToggle, true)
    this._el?.removeEventListener('keydown', this._onKeyDown)
  }

  attributeChangedCallback() {
    if (!this.isConnected || !this._el) return
    this._patch()
  }

  private _buildDom() {
    const el = document.createElement('div')
    el.className = 'accordion'
    for (const child of Array.from(this.childNodes)) el.appendChild(child)
    this._el = el
    this.replaceChildren(el)
    this._patch()
  }

  private _patch() {
    const el = this._el!

    const variant = this.getAttribute('variant')
    if (variant) { el.dataset.variant = variant } else { delete el.dataset.variant }

    if (this.hasAttribute('show-divider')) { el.dataset.showDivider = 'true' } else { delete el.dataset.showDivider }
    if (this.hasAttribute('compact')) { el.dataset.compact = 'true' } else { delete el.dataset.compact }
    if (this.hasAttribute('disable-animation')) { el.dataset.disableAnimation = '' } else { delete el.dataset.disableAnimation }
  }

  private _owns(node: Element) {
    return node.closest('.accordion') === this._el
  }

  private _handleToggle(event: Event) {
    const item = event.target as Element
    if (!(item instanceof HTMLDetailsElement) || !item.matches('.accordion-item') || !this._owns(item)) return
    if (this.getAttribute('selection-mode') !== 'single' || !item.open) return
    const items = this._el!.querySelectorAll<HTMLDetailsElement>('.accordion-item')
    items.forEach((other) => {
      if (other !== item && this._owns(other)) other.open = false
    })
  }

  private _handleKeyDown(event: KeyboardEvent) {
    const trigger = event.target as Element
    if (!(trigger instanceof HTMLElement) || !trigger.matches('.accordion-trigger') || !this._owns(trigger)) return
    const triggers = Array.from(this._el!.querySelectorAll<HTMLElement>('.accordion-trigger'))
      .filter(item => this._owns(item) && item.getAttribute('aria-disabled') !== 'true')
    const index = triggers.indexOf(trigger)
    if (index < 0) return
    let next: number | undefined
    if (event.key === 'ArrowDown') next = (index + 1) % triggers.length
    else if (event.key === 'ArrowUp') next = (index - 1 + triggers.length) % triggers.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = triggers.length - 1
    if (next === undefined) return
    event.preventDefault()
    triggers[next].focus()
  }
}

export class UmAccordionItem extends HTMLElement {
  static observedAttributes = ['disabled', 'title', 'subtitle']

  private _el: HTMLDetailsElement | null = null
  private _summary: HTMLElement | null = null
  private _titleWrapper: HTMLElement | null = null
  private _titleEl: HTMLElement | null = null
  private _subtitleEl: HTMLElement | null = null

  connectedCallback() {
    if (!this._el) this._build()
  }

  attributeChangedCallback() {
    if (this._el) this._patch()
  }

  private _build() {
    const details = document.createElement('details')
    details.className = 'accordion-item'

    const summary = document.createElement('summary')
    summary.className = 'accordion-trigger'
    summary.addEventListener('click', (event) => {
      if (this.hasAttribute('disabled')) event.preventDefault()
    })
    summary.addEventListener('keydown', (event) => {
      if (this.hasAttribute('disabled') && (event.key === 'Enter' || event.key === ' ')) event.preventDefault()
    })
    details.addEventListener('toggle', () => {
      if (this.hasAttribute('disabled') && details.open) details.open = false
    })

    const titleWrapper = document.createElement('span')
    titleWrapper.className = 'accordion-title-wrapper'
    const titleEl = document.createElement('span')
    titleEl.className = 'accordion-title'
    titleWrapper.appendChild(titleEl)

    const heading = document.createElement('h2')
    heading.className = 'accordion-heading'
    heading.appendChild(titleWrapper)
    summary.appendChild(heading)

    const iconSpan = document.createElement('span')
    iconSpan.className = 'accordion-trigger-icon'
    iconSpan.setAttribute('aria-hidden', 'true')
    const svg = document.createElementNS(SVG_NS, 'svg')
    svg.setAttribute('fill', 'none')
    svg.setAttribute('height', '1em')
    svg.setAttribute('viewBox', '0 0 24 24')
    svg.setAttribute('width', '1em')
    svg.setAttribute('stroke', 'currentColor')
    svg.setAttribute('stroke-linecap', 'round')
    svg.setAttribute('stroke-linejoin', 'round')
    svg.setAttribute('stroke-width', '1.5')
    const path = document.createElementNS(SVG_NS, 'path')
    path.setAttribute('d', 'M15.5 19l-7-7 7-7')
    svg.appendChild(path)
    iconSpan.appendChild(svg)
    summary.appendChild(iconSpan)
    details.appendChild(summary)

    // Authored children move (not clone) into the content region so their state survives.
    const content = document.createElement('div')
    content.className = 'accordion-content'
    for (const child of Array.from(this.childNodes)) content.appendChild(child)
    details.appendChild(content)

    this._el = details
    this._summary = summary
    this._titleWrapper = titleWrapper
    this._titleEl = titleEl
    this._patch()
    this.replaceChildren(details)
  }

  private _patch() {
    const details = this._el!
    const summary = this._summary!
    this._titleEl!.textContent = this.getAttribute('title') || ''

    const subtitle = this.getAttribute('subtitle')
    if (subtitle) {
      if (!this._subtitleEl) {
        this._subtitleEl = document.createElement('span')
        this._subtitleEl.className = 'accordion-subtitle'
      }
      this._subtitleEl.textContent = subtitle
      if (!this._subtitleEl.isConnected || this._subtitleEl.parentNode !== this._titleWrapper) {
        this._titleWrapper!.appendChild(this._subtitleEl)
      }
    } else {
      this._subtitleEl?.remove()
    }

    const disabled = this.hasAttribute('disabled')
    if (disabled) {
      details.dataset.disabled = 'true'
      details.open = false
      summary.tabIndex = -1
      summary.setAttribute('aria-disabled', 'true')
    } else {
      delete details.dataset.disabled
      summary.tabIndex = 0
      summary.removeAttribute('aria-disabled')
    }
  }
}
