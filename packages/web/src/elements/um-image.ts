import '@umstack/core/css/image'

export class UmImage extends HTMLElement {
  static observedAttributes = ['src', 'alt', 'fallback', 'shadow', 'radius', 'width', 'height', 'loading']

  private _frame: HTMLDivElement | null = null
  private _img: HTMLImageElement | null = null

  connectedCallback() {
    this._buildDom()
  }

  attributeChangedCallback() {
    if (!this.isConnected || !this._frame) return
    this._patch()
  }

  private _buildDom() {
    const frame = document.createElement('div')
    frame.className = 'img-frame'

    const img = document.createElement('img')
    img.className = 'img'
    img.addEventListener('load', () => {
      img.dataset.loaded = 'true'
      frame.dataset.loading = 'false'
    })
    img.addEventListener('error', () => {
      img.style.display = 'none'
      frame.dataset.loading = 'false'
      const fallback = this.getAttribute('fallback')
      if (fallback) {
        const fallbackEl = document.createElement('span')
        fallbackEl.className = 'img-fallback'
        fallbackEl.textContent = fallback
        frame.appendChild(fallbackEl)
      }
    })

    this._img = img
    this._frame = frame
    frame.appendChild(img)
    this.replaceChildren(frame)
    this._patch()
  }

  private _patch() {
    const frame = this._frame!
    const img = this._img!

    const src = this.getAttribute('src') || ''
    const alt = this.getAttribute('alt') || ''
    const shadow = this.getAttribute('shadow')
    const radius = this.getAttribute('radius')
    const width = this.getAttribute('width')
    const height = this.getAttribute('height')
    const loading = this.getAttribute('loading') as 'eager' | 'lazy' | null

    img.src = src
    img.alt = alt
    if (width) img.width = Number(width)
    if (height) img.height = Number(height)
    if (loading) img.loading = loading

    if (shadow) { frame.dataset.shadow = shadow } else { delete frame.dataset.shadow }
    if (radius) {
      frame.dataset.radius = radius
      img.dataset.radius = radius
    } else {
      delete frame.dataset.radius
      delete img.dataset.radius
    }

    if (src && !img.dataset.loaded) {
      frame.dataset.loading = 'true'
    }
  }
}
