import '@umstack/core/css/toast'
import { createXIcon } from '../icons.js'

export class UmToastRegion extends HTMLElement {
  static observedAttributes = ['placement']

  connectedCallback() {
    this._render()
  }

  attributeChangedCallback() {
    if (!this.isConnected) return
    this._patch()
  }

  private _render() {
    const wrapper = document.createElement('div')
    wrapper.className = 'toast-region'
    wrapper.setAttribute('aria-live', 'polite')

    const children = Array.from(this.childNodes).filter(
      (n) => !(n instanceof HTMLElement && n.classList.contains('toast-region'))
    )
    for (const child of children) {
      wrapper.appendChild(child)
    }

    this.replaceChildren(wrapper)
    this._patch()
  }

  private _patch() {
    const el = this.querySelector('.toast-region') as HTMLElement
    if (!el) return

    const placement = this.getAttribute('placement')
    if (placement) {
      el.dataset.placement = placement
    } else {
      delete el.dataset.placement
    }
  }
}

export class UmToast extends HTMLElement {
  static observedAttributes = ['color', 'variant', 'title', 'description', 'closeable', 'duration', 'exiting']

  private _timer: ReturnType<typeof setTimeout> | null = null

  connectedCallback() {
    this._render()
    this._startTimer()
  }

  disconnectedCallback() {
    this._clearTimer()
  }

  attributeChangedCallback() {
    if (!this.isConnected) return
    this._render()
  }

  private _clearTimer() {
    if (this._timer !== null) {
      clearTimeout(this._timer)
      this._timer = null
    }
  }

  private _startTimer() {
    this._clearTimer()
    const duration = parseInt(this.getAttribute('duration') || '5000', 10)
    if (duration > 0) {
      this._timer = setTimeout(() => {
        this.dispatchEvent(new CustomEvent('um-dismiss', {
          bubbles: true,
          composed: true,
        }))
      }, duration)
    }
  }

  private _render() {
    const color = this.getAttribute('color')
    const variant = this.getAttribute('variant')
    const title = this.getAttribute('title')
    const description = this.getAttribute('description')
    const closeable = this.hasAttribute('closeable')
    const exiting = this.hasAttribute('exiting')
    const duration = parseInt(this.getAttribute('duration') || '5000', 10)

    const el = document.createElement('div')
    el.className = 'toast'
    el.setAttribute('role', 'alert')
    if (color) el.dataset.color = color
    if (variant) el.dataset.variant = variant
    if (exiting) el.dataset.exiting = 'true'

    const body = document.createElement('div')
    body.className = 'toast-body'

    if (title) {
      const titleEl = document.createElement('div')
      titleEl.className = 'toast-title'
      titleEl.textContent = title
      body.appendChild(titleEl)
    }

    if (description) {
      const descEl = document.createElement('div')
      descEl.className = 'toast-description'
      descEl.textContent = description
      body.appendChild(descEl)
    }

    el.appendChild(body)

    if (closeable) {
      const closeBtn = document.createElement('button')
      closeBtn.className = 'toast-close'
      closeBtn.setAttribute('aria-label', 'Dismiss')
      const icon = createXIcon()
      icon.setAttribute('width', '1em')
      icon.setAttribute('height', '1em')
      closeBtn.appendChild(icon)
      closeBtn.addEventListener('click', () => {
        this.dispatchEvent(new CustomEvent('um-dismiss', {
          bubbles: true,
          composed: true,
        }))
      })
      el.appendChild(closeBtn)
    }

    if (duration > 0) {
      const progress = document.createElement('div')
      progress.className = 'toast-progress'
      progress.style.setProperty('--toast-duration', `${duration}ms`)
      el.appendChild(progress)
    }

    this.replaceChildren(el)
  }
}
