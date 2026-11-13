import { accessibilityAttributes, syncAriaAttributes } from '@umstack/core'
import '@umstack/core/css/breadcrumbs'

export class UmBreadcrumbs extends HTMLElement {
  static observedAttributes = [...accessibilityAttributes,
    'size', 'radius', 'color', 'underline', 'disabled',
  ]

  private _el: HTMLElement | null = null

  connectedCallback() {
    this._buildDom()
    syncAriaAttributes(this, this.querySelector('nav'))
  }

  attributeChangedCallback() {
    if (!this.isConnected || !this._el) return
    this._patch()
    syncAriaAttributes(this, this.querySelector('nav'))
  }

  private _buildDom() {
    const nav = document.createElement('nav')
    nav.setAttribute('aria-label', 'Breadcrumb')

    const ol = document.createElement('ol')
    ol.className = 'breadcrumbs'

    const childNodes = Array.from(this.childNodes)
    for (const child of childNodes) {
      ol.appendChild(child)
    }

    nav.appendChild(ol)
    this._el = ol
    this.replaceChildren(nav)
    this._patch()
  }

  private _patch() {
    const ol = this._el!

    const size = this.getAttribute('size')
    const radius = this.getAttribute('radius')
    const color = this.getAttribute('color')
    const underline = this.getAttribute('underline')
    const disabled = this.hasAttribute('disabled')

    if (size) { ol.dataset.size = size } else { delete ol.dataset.size }
    if (radius) { ol.dataset.radius = radius } else { delete ol.dataset.radius }
    if (color) { ol.dataset.color = color } else { delete ol.dataset.color }
    if (underline) { ol.dataset.underline = underline } else { delete ol.dataset.underline }
    if (disabled) { ol.dataset.disabled = 'true' } else { delete ol.dataset.disabled }
  }
}

export class UmBreadcrumbItem extends HTMLElement {
  static observedAttributes = [
    'href', 'current', 'separator', 'disabled',
  ]

  private _el: HTMLElement | null = null

  connectedCallback() {
    this._render()
  }

  attributeChangedCallback() {
    if (!this.isConnected) return
    this._render()
  }

  private _render() {
    const href = this.getAttribute('href')
    const isCurrent = this.hasAttribute('current')
    const separator = this.getAttribute('separator')

    const li = document.createElement('li')
    li.className = 'breadcrumb-item'

    if (isCurrent) {
      li.dataset.current = ''
      li.setAttribute('aria-current', 'page')
    }

    // Link or span
    if (href && !isCurrent) {
      const a = document.createElement('a')
      a.className = 'breadcrumb-link'
      a.href = href
      // Move slot children into the link
      const childNodes = Array.from(this.childNodes).filter(
        (n) => !(n instanceof HTMLElement && n.tagName === 'LI'),
      )
      for (const child of childNodes) {
        a.appendChild(child.cloneNode(true))
      }
      li.appendChild(a)
    } else {
      const span = document.createElement('span')
      const childNodes = Array.from(this.childNodes).filter(
        (n) => !(n instanceof HTMLElement && n.tagName === 'LI'),
      )
      for (const child of childNodes) {
        span.appendChild(child.cloneNode(true))
      }
      li.appendChild(span)
    }

    // Separator
    if (!isCurrent) {
      const sep = document.createElement('span')
      sep.className = 'breadcrumb-separator'
      sep.setAttribute('aria-hidden', 'true')

      if (separator) {
        sep.textContent = separator
      } else {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
        svg.setAttribute('viewBox', '0 0 24 24')
        svg.setAttribute('width', '1em')
        svg.setAttribute('height', '1em')
        svg.setAttribute('fill', 'none')
        svg.setAttribute('stroke', 'currentColor')
        svg.setAttribute('stroke-width', '2')
        const polyline = document.createElementNS('http://www.w3.org/2000/svg', 'polyline')
        polyline.setAttribute('points', '9 6 15 12 9 18')
        svg.appendChild(polyline)
        sep.appendChild(svg)
      }

      li.appendChild(sep)
    }

    this._el = li
    this.replaceChildren(li)
  }
}
