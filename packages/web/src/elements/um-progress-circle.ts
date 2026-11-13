import { progressPercent } from '@umstack/core'
import '@umstack/core/css/progress-circle'

const RADIUS = 16
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export class UmProgressCircle extends HTMLElement {
  static observedAttributes = [
    'value', 'min', 'max', 'stroke-width', 'color', 'size',
    'indeterminate', 'disable-animation', 'label',
  ]

  private _el: HTMLDivElement | null = null

  connectedCallback() {
    this._buildDom()
  }

  attributeChangedCallback() {
    if (!this.isConnected || !this._el) return
    this._buildDom()
  }

  private _buildDom() {
    const el = document.createElement('div')
    el.className = 'progress-circle'

    const value = Number(this.getAttribute('value') ?? 0)
    const min = Number(this.getAttribute('min') ?? 0)
    const max = Number(this.getAttribute('max') ?? 100)
    const strokeWidth = Number(this.getAttribute('stroke-width') ?? 3)
    const pct = progressPercent(value, min, max)
    const offset = CIRCUMFERENCE - (pct / 100) * CIRCUMFERENCE

    const color = this.getAttribute('color')
    const size = this.getAttribute('size')
    const indeterminate = this.hasAttribute('indeterminate')
    const disableAnimation = this.hasAttribute('disable-animation')

    const progress = document.createElement('progress')
    progress.className = 'progress-native'
    progress.max = 100
    if (!indeterminate) progress.value = pct
    progress.setAttribute('aria-label', this.getAttribute('label') || 'Progress')
    if (!indeterminate) progress.setAttribute('aria-valuetext', `${Math.round(pct)}%`)
    el.appendChild(progress)

    if (color) el.dataset.color = color
    if (size) el.dataset.size = size
    if (indeterminate) el.dataset.indeterminate = ''
    if (disableAnimation) el.dataset.disableAnimation = ''

    const svgNS = 'http://www.w3.org/2000/svg'
    const svg = document.createElementNS(svgNS, 'svg')
    svg.setAttribute('aria-hidden', 'true')
    svg.setAttribute('class', 'progress-circle-track')
    svg.setAttribute('viewBox', '0 0 36 36')
    svg.setAttribute('fill', 'none')

    const bgCircle = document.createElementNS(svgNS, 'circle')
    bgCircle.setAttribute('class', 'progress-circle-bg')
    bgCircle.setAttribute('cx', '18')
    bgCircle.setAttribute('cy', '18')
    bgCircle.setAttribute('r', String(RADIUS))
    bgCircle.setAttribute('stroke-width', String(strokeWidth))
    svg.appendChild(bgCircle)

    const fillCircle = document.createElementNS(svgNS, 'circle')
    fillCircle.setAttribute('class', 'progress-circle-fill')
    fillCircle.setAttribute('cx', '18')
    fillCircle.setAttribute('cy', '18')
    fillCircle.setAttribute('r', String(RADIUS))
    fillCircle.setAttribute('stroke-width', String(strokeWidth))
    fillCircle.setAttribute('stroke-dasharray', String(CIRCUMFERENCE))
    fillCircle.setAttribute('stroke-dashoffset', indeterminate ? '0' : String(offset))
    fillCircle.setAttribute('stroke-linecap', 'round')
    fillCircle.setAttribute('transform', 'rotate(-90 18 18)')
    svg.appendChild(fillCircle)

    el.appendChild(svg)

    // Move existing children (slot content) into content div
    const children = Array.from(this._el
      ? this._el.querySelector('.progress-circle-content')?.childNodes ?? []
      : this.childNodes)
    if (children.length > 0) {
      const contentDiv = document.createElement('div')
      contentDiv.className = 'progress-circle-content'
      for (const child of children) {
        contentDiv.appendChild(child)
      }
      el.appendChild(contentDiv)
    }

    this._el = el
    this.replaceChildren(el)
  }
}
