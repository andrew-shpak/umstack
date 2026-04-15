import '@umstack/core/css/avatar'

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export class UmAvatar extends HTMLElement {
  static observedAttributes = [
    'src', 'alt', 'name', 'color', 'size', 'radius',
    'bordered', 'disabled',
  ]

  private _el: HTMLElement | null = null
  private _img: HTMLImageElement | null = null
  private _nameEl: HTMLElement | null = null

  connectedCallback() {
    this._buildDom()
  }

  attributeChangedCallback() {
    if (!this.isConnected || !this._el) return
    this._patch()
  }

  private _buildDom() {
    const el = document.createElement('span')
    el.className = 'avatar'

    const img = document.createElement('img')
    img.className = 'avatar-img'
    img.addEventListener('load', () => {
      img.dataset.loaded = 'true'
    })
    img.addEventListener('error', () => {
      img.dataset.loaded = 'false'
    })
    this._img = img
    el.appendChild(img)

    const nameEl = document.createElement('span')
    nameEl.className = 'avatar-name'
    this._nameEl = nameEl
    el.appendChild(nameEl)

    this._el = el
    this.replaceChildren(el)
    this._patch()
  }

  private _patch() {
    const el = this._el!
    const img = this._img!
    const nameEl = this._nameEl!

    const src = this.getAttribute('src')
    const alt = this.getAttribute('alt') || ''
    const name = this.getAttribute('name')
    const color = this.getAttribute('color')
    const size = this.getAttribute('size')
    const radius = this.getAttribute('radius')
    const isBordered = this.hasAttribute('bordered')
    const isDisabled = this.hasAttribute('disabled')

    if (color) { el.dataset.color = color } else { delete el.dataset.color }
    if (size) { el.dataset.size = size } else { delete el.dataset.size }
    if (radius) { el.dataset.radius = radius } else { delete el.dataset.radius }
    if (isBordered) { el.dataset.bordered = '' } else { delete el.dataset.bordered }
    if (isDisabled) { el.dataset.disabled = 'true' } else { delete el.dataset.disabled }

    if (src) {
      img.src = src
      img.alt = alt || name || ''
      img.style.display = ''
    } else {
      img.removeAttribute('src')
      img.style.display = 'none'
      delete img.dataset.loaded
    }

    if (name && !src) {
      nameEl.textContent = getInitials(name)
      nameEl.style.display = ''
    } else {
      nameEl.textContent = ''
      nameEl.style.display = 'none'
    }
  }
}

export class UmAvatarGroup extends HTMLElement {
  static observedAttributes = ['max']

  private _el: HTMLElement | null = null
  private _countEl: HTMLElement | null = null

  connectedCallback() {
    this._buildDom()
  }

  attributeChangedCallback() {
    if (!this.isConnected || !this._el) return
    this._patch()
  }

  private _buildDom() {
    const el = document.createElement('div')
    el.className = 'avatar-group'

    const childNodes = Array.from(this.childNodes)
    for (const child of childNodes) {
      el.appendChild(child)
    }

    const countEl = document.createElement('span')
    countEl.className = 'avatar'
    this._countEl = countEl

    this._el = el
    this.replaceChildren(el)
    this._patch()
  }

  private _patch() {
    const el = this._el!
    const countEl = this._countEl!
    const maxAttr = this.getAttribute('max')

    if (maxAttr) {
      const max = parseInt(maxAttr, 10)
      const avatars = Array.from(el.querySelectorAll(':scope > .avatar:not(.avatar-count)'))
      let hiddenCount = 0

      avatars.forEach((av, i) => {
        if (i < max) {
          (av as HTMLElement).style.display = ''
        } else {
          (av as HTMLElement).style.display = 'none'
          hiddenCount++
        }
      })

      if (hiddenCount > 0) {
        countEl.textContent = `+${hiddenCount}`
        countEl.classList.add('avatar-count')
        if (!countEl.parentElement) {
          el.appendChild(countEl)
        }
      } else {
        countEl.remove()
      }
    } else {
      // Show all avatars
      const avatars = el.querySelectorAll(':scope > .avatar')
      avatars.forEach((av) => {
        (av as HTMLElement).style.display = ''
      })
      countEl.remove()
    }
  }
}
