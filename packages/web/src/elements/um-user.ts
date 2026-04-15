import '@umstack/core/css/user'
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

export class UmUser extends HTMLElement {
  static observedAttributes = [
    'name', 'description', 'avatar-src', 'avatar-name',
    'avatar-color', 'avatar-size', 'avatar-radius',
  ]

  private _el: HTMLElement | null = null

  connectedCallback() {
    this._render()
  }

  attributeChangedCallback() {
    if (!this.isConnected || !this._el) return
    this._render()
  }

  private _render() {
    const name = this.getAttribute('name') || ''
    const description = this.getAttribute('description')
    const avatarSrc = this.getAttribute('avatar-src')
    const avatarName = this.getAttribute('avatar-name')
    const avatarColor = this.getAttribute('avatar-color')
    const avatarSize = this.getAttribute('avatar-size') || 'sm'
    const avatarRadius = this.getAttribute('avatar-radius')

    const wrapper = document.createElement('div')
    wrapper.className = 'user'

    // Avatar
    const avatar = document.createElement('span')
    avatar.className = 'avatar'
    avatar.dataset.size = avatarSize
    if (avatarColor) avatar.dataset.color = avatarColor
    if (avatarRadius) avatar.dataset.radius = avatarRadius

    if (avatarSrc) {
      const img = document.createElement('img')
      img.className = 'avatar-img'
      img.src = avatarSrc
      img.alt = name
      img.addEventListener('load', () => { img.dataset.loaded = 'true' })
      avatar.appendChild(img)
    } else {
      const nameEl = document.createElement('span')
      nameEl.className = 'avatar-name'
      nameEl.textContent = getInitials(avatarName || name)
      avatar.appendChild(nameEl)
    }

    wrapper.appendChild(avatar)

    // Body
    const body = document.createElement('div')
    body.className = 'user-body'

    const nameSpan = document.createElement('span')
    nameSpan.className = 'user-name'
    nameSpan.textContent = name
    body.appendChild(nameSpan)

    if (description) {
      const descSpan = document.createElement('span')
      descSpan.className = 'user-description'
      descSpan.textContent = description
      body.appendChild(descSpan)
    }

    wrapper.appendChild(body)

    this._el = wrapper
    this.replaceChildren(wrapper)
  }
}
