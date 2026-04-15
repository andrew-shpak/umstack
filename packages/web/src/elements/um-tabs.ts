import '@umstack/core/css/tabs'

export class UmTabs extends HTMLElement {
  static observedAttributes = [
    'variant', 'color', 'size', 'radius', 'full-width',
    'selected-key', 'default-selected-key',
  ]

  private _el: HTMLElement | null = null
  private _initialized = false
  private _cursorEl: HTMLElement | null = null

  connectedCallback() {
    this._buildDom()
    this._el!.addEventListener('click', this._handleClick.bind(this))
    this._el!.addEventListener('keydown', this._handleKeyDown.bind(this))
    requestAnimationFrame(() => {
      this._initSelection()
      this._updateCursor()
    })
  }

  attributeChangedCallback() {
    if (!this.isConnected || !this._el) return
    this._patch()
    if (this.hasAttribute('selected-key')) {
      this._syncSelection(this.getAttribute('selected-key')!)
    }
  }

  private _buildDom() {
    const el = document.createElement('div')
    el.className = 'tabs'

    const childNodes = Array.from(this.childNodes).filter(
      (n) => !(n instanceof HTMLElement && n.classList.contains('tabs'))
    )
    for (const child of childNodes) {
      el.appendChild(child)
    }

    this._el = el
    this.replaceChildren(el)
    this._patch()
  }

  private _patch() {
    const el = this._el!

    const variant = this.getAttribute('variant')
    const color = this.getAttribute('color')
    const size = this.getAttribute('size')
    const radius = this.getAttribute('radius')

    if (variant) { el.dataset.variant = variant } else { delete el.dataset.variant }
    if (color) { el.dataset.color = color } else { delete el.dataset.color }
    if (size) { el.dataset.size = size } else { delete el.dataset.size }
    if (radius) { el.dataset.radius = radius } else { delete el.dataset.radius }
    if (this.hasAttribute('full-width')) { el.dataset.fullWidth = '' } else { delete el.dataset.fullWidth }
  }

  private _initSelection() {
    if (this._initialized) return
    this._initialized = true

    const defaultKey = this.getAttribute('default-selected-key') || this.getAttribute('selected-key')

    if (defaultKey) {
      this._syncSelection(defaultKey)
    } else {
      // Select first enabled tab
      const firstTab = this._el!.querySelector<HTMLElement>('.tab:not([data-disabled="true"])')
      if (firstTab) {
        const key = firstTab.dataset.key
        if (key) this._syncSelection(key)
      }
    }
  }

  private _syncSelection(key: string) {
    const tabs = this._el!.querySelectorAll<HTMLElement>('.tab')
    tabs.forEach((tab) => {
      const isSelected = tab.dataset.key === key
      if (isSelected) {
        tab.setAttribute('aria-selected', 'true')
        tab.dataset.selected = 'true'
        tab.setAttribute('tabindex', '0')
      } else {
        tab.removeAttribute('aria-selected')
        delete tab.dataset.selected
        tab.setAttribute('tabindex', '-1')
      }
    })

    const panels = this._el!.querySelectorAll<HTMLElement>('.tab-panel')
    panels.forEach((panel) => {
      if (panel.dataset.key === key) {
        delete panel.dataset.hidden
      } else {
        panel.dataset.hidden = 'true'
      }
    })

    this._updateCursor()
  }

  private _updateCursor() {
    const variant = this.getAttribute('variant')
    if (variant === 'underlined' || variant === 'light') return

    const tablist = this._el!.querySelector('[role="tablist"]')
    if (!tablist) return

    if (!this._cursorEl) {
      this._cursorEl = document.createElement('span')
      this._cursorEl.className = 'tab-cursor'
      tablist.prepend(this._cursorEl)
    }

    const selectedTab = this._el!.querySelector<HTMLElement>('.tab[data-selected="true"]')
    if (!selectedTab) return

    this._cursorEl.style.left = `${selectedTab.offsetLeft}px`
    this._cursorEl.style.top = `${selectedTab.offsetTop}px`
    this._cursorEl.style.width = `${selectedTab.offsetWidth}px`
    this._cursorEl.style.height = `${selectedTab.offsetHeight}px`
    requestAnimationFrame(() => this._cursorEl?.setAttribute('data-animated', 'true'))
  }

  private _handleClick(e: Event) {
    const tab = (e.target as HTMLElement).closest('.tab') as HTMLElement | null
    if (!tab || tab.dataset.disabled === 'true') return
    const key = tab.dataset.key
    if (key) {
      this._syncSelection(key)
      this.dispatchEvent(new CustomEvent('selection-change', { detail: { key }, bubbles: true }))
    }
  }

  private _handleKeyDown(e: KeyboardEvent) {
    const tab = (e.target as HTMLElement).closest('.tab') as HTMLElement | null
    if (!tab) return

    const tabs = Array.from(this._el!.querySelectorAll<HTMLElement>('.tab:not([data-disabled="true"])'))
    if (!tabs.length) return

    const currentIndex = tabs.indexOf(tab)
    if (currentIndex < 0) return

    let newIndex: number | undefined
    if (e.key === 'ArrowRight') {
      newIndex = (currentIndex + 1) % tabs.length
    } else if (e.key === 'ArrowLeft') {
      newIndex = (currentIndex - 1 + tabs.length) % tabs.length
    } else if (e.key === 'Home') {
      newIndex = 0
    } else if (e.key === 'End') {
      newIndex = tabs.length - 1
    }

    if (newIndex !== undefined) {
      e.preventDefault()
      const newTab = tabs[newIndex]
      newTab.focus()
      const key = newTab.dataset.key
      if (key) {
        this._syncSelection(key)
        this.dispatchEvent(new CustomEvent('selection-change', { detail: { key }, bubbles: true }))
      }
    }
  }
}

export class UmTabList extends HTMLElement {
  static observedAttributes = ['vertical', 'aria-label']

  connectedCallback() {
    const el = document.createElement('div')
    el.className = 'tabs-list'
    el.setAttribute('role', 'tablist')

    const ariaLabel = this.getAttribute('aria-label')
    if (ariaLabel) el.setAttribute('aria-label', ariaLabel)
    if (this.hasAttribute('vertical')) el.dataset.vertical = ''

    for (const child of Array.from(this.childNodes)) {
      el.appendChild(child)
    }

    this.replaceChildren(el)
  }
}

export class UmTab extends HTMLElement {
  static observedAttributes = ['tab-id', 'selected', 'disabled']

  connectedCallback() {
    this._render()
  }

  attributeChangedCallback() {
    if (!this.isConnected) return
    this._render()
  }

  private _render() {
    const id = this.getAttribute('tab-id') || ''
    const selected = this.hasAttribute('selected')
    const disabled = this.hasAttribute('disabled')

    const btn = document.createElement('button')
    btn.className = 'tab'
    btn.setAttribute('role', 'tab')
    btn.id = `tab-${id}`
    btn.setAttribute('aria-controls', `panel-${id}`)
    btn.dataset.key = id

    if (selected) {
      btn.setAttribute('aria-selected', 'true')
      btn.dataset.selected = 'true'
      btn.setAttribute('tabindex', '0')
    } else {
      btn.setAttribute('tabindex', '-1')
    }

    if (disabled) {
      btn.dataset.disabled = 'true'
      btn.disabled = true
    }

    const childNodes = Array.from(this.childNodes).filter(
      (n) => !(n instanceof HTMLElement && n.tagName === 'BUTTON'),
    )
    for (const child of childNodes) {
      btn.appendChild(child.cloneNode(true))
    }

    this.replaceChildren(btn)
  }
}

export class UmTabPanel extends HTMLElement {
  static observedAttributes = ['tab-id', 'hidden']

  connectedCallback() {
    this._render()
  }

  attributeChangedCallback() {
    if (!this.isConnected) return
    this._render()
  }

  private _render() {
    const id = this.getAttribute('tab-id') || ''
    const isHidden = this.hasAttribute('hidden')

    const el = document.createElement('div')
    el.className = 'tab-panel'
    el.setAttribute('role', 'tabpanel')
    el.id = `panel-${id}`
    el.setAttribute('aria-labelledby', `tab-${id}`)
    el.dataset.key = id
    if (isHidden) el.dataset.hidden = 'true'

    const childNodes = Array.from(this.childNodes).filter(
      (n) => !(n instanceof HTMLElement && n.classList.contains('tab-panel')),
    )
    for (const child of childNodes) {
      el.appendChild(child.cloneNode(true))
    }

    this.replaceChildren(el)
  }
}
