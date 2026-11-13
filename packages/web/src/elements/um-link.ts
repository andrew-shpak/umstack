import { accessibilityAttributes, syncAriaAttributes } from '@umstack/core'
import '@umstack/core/css/link'

export class UmLink extends HTMLElement {
  static observedAttributes = [...accessibilityAttributes,
    'color', 'size', 'underline', 'block', 'disabled',
    'external', 'show-anchor-icon', 'disable-animation',
    'href',
  ]

  private _anchor: HTMLAnchorElement | null = null

  connectedCallback() {
    this._buildDom()
    syncAriaAttributes(this, this.querySelector('a'))
  }

  attributeChangedCallback() {
    if (!this.isConnected || !this._anchor) return
    this._patch()
    syncAriaAttributes(this, this.querySelector('a'))
  }

  private _buildDom() {
    const anchor = document.createElement('a')
    anchor.className = 'link'
    this._anchor = anchor

    // Move children into the anchor
    while (this.firstChild) {
      anchor.appendChild(this.firstChild)
    }

    this.appendChild(anchor)
    this._patch()
  }

  private _patch() {
    const anchor = this._anchor!

    const color = this.getAttribute('color')
    const size = this.getAttribute('size')
    const underline = this.getAttribute('underline')
    const isBlock = this.hasAttribute('block')
    const isDisabled = this.hasAttribute('disabled')
    const isExternal = this.hasAttribute('external')
    const showAnchorIcon = this.getAttribute('show-anchor-icon')
    const disableAnimation = this.hasAttribute('disable-animation')
    const href = this.getAttribute('href')

    if (color) { anchor.dataset.color = color } else { delete anchor.dataset.color }
    if (size) { anchor.dataset.size = size } else { delete anchor.dataset.size }
    if (underline) { anchor.dataset.underline = underline } else { delete anchor.dataset.underline }
    if (isBlock) { anchor.dataset.block = '' } else { delete anchor.dataset.block }
    if (disableAnimation) { anchor.dataset.disableAnimation = '' } else { delete anchor.dataset.disableAnimation }

    if (isDisabled) {
      anchor.dataset.disabled = 'true'
      anchor.setAttribute('aria-disabled', 'true')
      anchor.tabIndex = -1
      anchor.removeAttribute('href')
    } else {
      delete anchor.dataset.disabled
      anchor.removeAttribute('aria-disabled')
      anchor.removeAttribute('tabindex')
      if (href) { anchor.href = href } else { anchor.removeAttribute('href') }
    }

    if (isExternal) {
      anchor.target = '_blank'
      anchor.rel = 'noreferrer'
    } else {
      anchor.removeAttribute('target')
      anchor.removeAttribute('rel')
    }

    // Anchor icon
    const existingIcon = anchor.querySelector('.link-icon')
    if (isExternal && showAnchorIcon !== 'false') {
      if (!existingIcon) {
        const iconSpan = document.createElement('span')
        iconSpan.className = 'link-icon'
        iconSpan.setAttribute('aria-hidden', 'true')
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
        svg.setAttribute('width', '1em')
        svg.setAttribute('height', '1em')
        svg.setAttribute('viewBox', '0 0 24 24')
        svg.setAttribute('fill', 'none')
        svg.setAttribute('stroke', 'currentColor')
        svg.setAttribute('stroke-width', '2')
        svg.setAttribute('stroke-linecap', 'round')
        svg.setAttribute('stroke-linejoin', 'round')
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
        path.setAttribute('d', 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6')
        svg.appendChild(path)
        const polyline = document.createElementNS('http://www.w3.org/2000/svg', 'polyline')
        polyline.setAttribute('points', '15 3 21 3 21 9')
        svg.appendChild(polyline)
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line')
        line.setAttribute('x1', '10')
        line.setAttribute('x2', '21')
        line.setAttribute('y1', '14')
        line.setAttribute('y2', '3')
        svg.appendChild(line)
        iconSpan.appendChild(svg)
        anchor.appendChild(iconSpan)
      }
    } else {
      if (existingIcon) existingIcon.remove()
    }
  }
}
