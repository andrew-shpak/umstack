import '@umstack/core/css/scroll-shadow'

export class UmScrollShadow extends HTMLElement {
  static observedAttributes = ['size', 'orientation', 'hide-scrollbar']

  private _el: HTMLDivElement | null = null

  connectedCallback() {
    this._buildDom()
  }

  attributeChangedCallback() {
    if (!this.isConnected || !this._el) return
    this._patch()
  }

  private _buildDom() {
    const el = document.createElement('div')
    el.className = 'scroll-shadow'

    const childNodes = Array.from(this.childNodes).filter(
      (n) => !(n instanceof HTMLElement && n.classList.contains('scroll-shadow'))
    )
    for (const child of childNodes) {
      el.appendChild(child)
    }

    el.addEventListener('scroll', () => this._updateScroll())

    this._el = el
    this.replaceChildren(el)
    this._patch()

    // Initial scroll detection after layout
    requestAnimationFrame(() => this._updateScroll())
  }

  private _patch() {
    const el = this._el!
    const orientation = this.getAttribute('orientation')
    const size = this.getAttribute('size')
    const hideScrollbar = this.hasAttribute('hide-scrollbar')

    if (orientation) { el.dataset.orientation = orientation } else { delete el.dataset.orientation }
    if (size) { el.dataset.size = size } else { delete el.dataset.size }
    if (hideScrollbar) { el.dataset.hideScrollbar = '' } else { delete el.dataset.hideScrollbar }
  }

  private _updateScroll() {
    const el = this._el
    if (!el) return

    const isVertical = this.getAttribute('orientation') === 'vertical'

    let atStart: boolean
    let atEnd: boolean

    if (isVertical) {
      atStart = el.scrollTop <= 1
      atEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 1
    } else {
      atStart = el.scrollLeft <= 1
      atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1
    }

    if (atStart && atEnd) {
      delete el.dataset.scroll
    } else if (atStart) {
      el.dataset.scroll = 'end'
    } else if (atEnd) {
      el.dataset.scroll = 'start'
    } else {
      el.dataset.scroll = 'both'
    }
  }
}
