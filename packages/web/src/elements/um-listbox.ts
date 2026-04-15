import '@umstack/core/css/listbox'

export class UmListbox extends HTMLElement {
  static observedAttributes = ['selection-mode']

  connectedCallback() {
    this._render()
    this._setupKeyboard()
  }

  attributeChangedCallback() {
    if (!this.isConnected) return
    this._patch()
  }

  private _render() {
    const wrapper = document.createElement('div')
    wrapper.className = 'listbox'
    wrapper.setAttribute('role', 'listbox')

    const children = Array.from(this.childNodes).filter(
      (n) => !(n instanceof HTMLElement && n.classList.contains('listbox'))
    )
    for (const child of children) {
      wrapper.appendChild(child)
    }

    this.replaceChildren(wrapper)
    this._patch()
  }

  private _patch() {
    const el = this.querySelector('.listbox') as HTMLElement
    if (!el) return

    const mode = this.getAttribute('selection-mode')
    if (mode === 'multiple') {
      el.setAttribute('aria-multiselectable', 'true')
    } else {
      el.removeAttribute('aria-multiselectable')
    }
  }

  private _setupKeyboard() {
    this.addEventListener('keydown', (event: KeyboardEvent) => {
      const item = (event.target as HTMLElement).closest('.listbox-item[role="option"]') as HTMLElement | null
      if (!item) return
      const items = Array.from(this.querySelectorAll<HTMLElement>('.listbox-item[role="option"]:not([data-disabled="true"])'))
      if (!items.length) return
      const index = items.indexOf(item)
      if (index < 0) return

      let nextIndex: number | undefined
      if (event.key === 'ArrowDown') nextIndex = (index + 1) % items.length
      if (event.key === 'ArrowUp') nextIndex = (index - 1 + items.length) % items.length
      if (event.key === 'Home') nextIndex = 0
      if (event.key === 'End') nextIndex = items.length - 1

      if (nextIndex === undefined) return
      event.preventDefault()
      const nextItem = items[nextIndex]
      nextItem.focus()
    })
  }
}

export class UmListboxItem extends HTMLElement {
  static observedAttributes = ['selected', 'active', 'disabled']

  connectedCallback() {
    this._render()
  }

  attributeChangedCallback() {
    if (!this.isConnected) return
    this._patch()
  }

  private _render() {
    const el = document.createElement('div')
    el.className = 'listbox-item'
    el.setAttribute('role', 'option')

    const childNodes = Array.from(this.childNodes).filter(
      (n) => !(n instanceof HTMLElement && n.classList.contains('listbox-item'))
    )
    for (const child of childNodes) {
      el.appendChild(child)
    }

    this.replaceChildren(el)
    this._patch()
  }

  private _patch() {
    const el = this.querySelector('.listbox-item') as HTMLElement
    if (!el) return

    const selected = this.hasAttribute('selected')
    const active = this.hasAttribute('active')
    const disabled = this.hasAttribute('disabled')

    if (selected) el.dataset.selected = 'true'; else delete el.dataset.selected
    if (active) el.dataset.active = 'true'; else delete el.dataset.active
    if (disabled) { el.dataset.disabled = 'true'; el.tabIndex = -1 } else { delete el.dataset.disabled; el.tabIndex = 0 }

    el.setAttribute('aria-selected', String(selected))
  }
}

export class UmListboxSection extends HTMLElement {
  static observedAttributes = ['title']

  connectedCallback() {
    this._render()
  }

  attributeChangedCallback() {
    if (!this.isConnected) return
    this._render()
  }

  private _render() {
    const el = document.createElement('div')
    el.className = 'listbox-section'
    el.setAttribute('role', 'group')

    const title = this.getAttribute('title')
    if (title) {
      const titleEl = document.createElement('div')
      titleEl.className = 'listbox-section-title'
      titleEl.textContent = title
      el.appendChild(titleEl)
    }

    const children = Array.from(this.childNodes).filter(
      (n) => !(n instanceof HTMLElement && (n.classList.contains('listbox-section') || n.classList.contains('listbox-section-title')))
    )
    for (const child of children) {
      el.appendChild(child)
    }

    this.replaceChildren(el)
  }
}
