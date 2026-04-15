import '@umstack/core/css/accordion'

export class UmAccordion extends HTMLElement {
  static observedAttributes = [
    'variant', 'selection-mode', 'show-divider', 'compact', 'disable-animation',
  ]

  private _el: HTMLElement | null = null

  connectedCallback() {
    this._buildDom()
    this._el!.addEventListener('toggle', this._handleToggle.bind(this), true)
  }

  disconnectedCallback() {
    this._el?.removeEventListener('toggle', this._handleToggle.bind(this), true)
  }

  attributeChangedCallback() {
    if (!this.isConnected || !this._el) return
    this._patch()
  }

  private _buildDom() {
    const el = document.createElement('div')
    el.className = 'accordion'

    const childNodes = Array.from(this.childNodes).filter(
      (n) => !(n instanceof HTMLElement && n.classList.contains('accordion'))
    )
    const oldEl = this._el
    if (oldEl) {
      for (const child of Array.from(oldEl.childNodes)) {
        el.appendChild(child)
      }
    } else {
      for (const child of childNodes) {
        el.appendChild(child)
      }
    }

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

  private _handleToggle(event: Event) {
    const item = event.target as HTMLDetailsElement
    if (!item.matches('.accordion-item')) return
    if (this.getAttribute('selection-mode') === 'single' && item.open) {
      const items = this._el!.querySelectorAll<HTMLDetailsElement>('.accordion-item')
      items.forEach((el) => {
        if (el !== item) el.open = false
      })
    }
  }
}

export class UmAccordionItem extends HTMLElement {
  static observedAttributes = ['disabled', 'title', 'subtitle']

  private _el: HTMLDetailsElement | null = null

  connectedCallback() {
    this._render()
  }

  attributeChangedCallback() {
    if (!this.isConnected) return
    this._render()
  }

  private _render() {
    const title = this.getAttribute('title') || ''
    const subtitle = this.getAttribute('subtitle')
    const disabled = this.hasAttribute('disabled')

    const details = document.createElement('details')
    details.className = 'accordion-item'
    if (disabled) { details.dataset.disabled = 'true' }

    const summary = document.createElement('summary')
    summary.className = 'accordion-trigger'

    // Title wrapper
    const titleWrapper = document.createElement('span')
    titleWrapper.className = 'accordion-title-wrapper'

    const titleEl = document.createElement('span')
    titleEl.className = 'accordion-title'
    titleEl.textContent = title
    titleWrapper.appendChild(titleEl)

    if (subtitle) {
      const subtitleEl = document.createElement('span')
      subtitleEl.className = 'accordion-subtitle'
      subtitleEl.textContent = subtitle
      titleWrapper.appendChild(subtitleEl)
    }

    // Heading wrapper
    const heading = document.createElement('h2')
    heading.className = 'accordion-heading'
    heading.appendChild(titleWrapper)

    summary.appendChild(heading)

    // Indicator icon
    const iconSpan = document.createElement('span')
    iconSpan.className = 'accordion-trigger-icon'
    iconSpan.setAttribute('aria-hidden', 'true')
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    svg.setAttribute('fill', 'none')
    svg.setAttribute('height', '1em')
    svg.setAttribute('viewBox', '0 0 24 24')
    svg.setAttribute('width', '1em')
    svg.setAttribute('stroke', 'currentColor')
    svg.setAttribute('stroke-linecap', 'round')
    svg.setAttribute('stroke-linejoin', 'round')
    svg.setAttribute('stroke-width', '1.5')
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    path.setAttribute('d', 'M15.5 19l-7-7 7-7')
    svg.appendChild(path)
    iconSpan.appendChild(svg)
    summary.appendChild(iconSpan)

    details.appendChild(summary)

    // Content
    const content = document.createElement('div')
    content.className = 'accordion-content'

    // Move slot children into content
    const childNodes = Array.from(this.childNodes).filter(
      (n) => !(n instanceof HTMLElement && n.tagName === 'DETAILS'),
    )
    for (const child of childNodes) {
      content.appendChild(child.cloneNode(true))
    }

    details.appendChild(content)

    this._el = details
    this.replaceChildren(details)
  }
}
