import '@umstack/core/css/tabs'

let nextTabsId = 0

/** Moves the host's authored children into `target`, skipping a wrapper rendered earlier. */
function adoptChildren(host: HTMLElement, target: HTMLElement) {
  for (const child of Array.from(host.childNodes)) {
    if (child !== target) target.appendChild(child)
  }
}

export class UmTabs extends HTMLElement {
  static observedAttributes = [
    'variant', 'color', 'size', 'radius', 'full-width',
    'selected-key', 'default-selected-key', 'keyboard-activation',
  ]

  private _el: HTMLElement | null = null
  private readonly _id = `um-tabs-${++nextTabsId}`
  private _cursorEl: HTMLElement | null = null
  private _selectedKey: string | undefined
  private _focusedTab: HTMLElement | null = null
  private _initialized = false
  private _syncQueued = false
  private _observer: MutationObserver | null = null
  private _resizeObserver: ResizeObserver | null = null
  private readonly _onClick = (e: Event) => this._handleClick(e)
  private readonly _onKeyDown = (e: KeyboardEvent) => this._handleKeyDown(e)
  private readonly _onFocusIn = (e: FocusEvent) => {
    const tab = this._targetTab(e)
    if (!tab || this._isDisabled(tab)) return
    this._focusedTab = tab
    this._sync()
  }
  private readonly _onFocusOut = (e: FocusEvent) => {
    if (!(e.relatedTarget instanceof Node) || !this._el?.contains(e.relatedTarget)) {
      this._focusedTab = null
      this._queueSync()
    }
  }

  connectedCallback() {
    if (!this._el) this._buildDom()
    if (!this._initialized) {
      this._initialized = true
      this._selectedKey = this.getAttribute('default-selected-key') ?? undefined
    }
    const el = this._el!
    el.addEventListener('click', this._onClick)
    el.addEventListener('keydown', this._onKeyDown)
    el.addEventListener('focusin', this._onFocusIn)
    el.addEventListener('focusout', this._onFocusOut)
    // Child tabs upgrade after this element connects (and may stream in later),
    // so selection is re-synchronized whenever the subtree changes.
    this._observer = new MutationObserver(() => this._queueSync())
    this._observer.observe(el, {
      childList: true, subtree: true, attributes: true, attributeFilter: ['data-key', 'data-disabled', 'disabled', 'selected'],
    })
    if (typeof ResizeObserver !== 'undefined') {
      this._resizeObserver = new ResizeObserver(() => this._updateCursor())
      this._resizeObserver.observe(el)
    }
    this._queueSync()
  }

  disconnectedCallback() {
    this._el?.removeEventListener('click', this._onClick)
    this._el?.removeEventListener('keydown', this._onKeyDown)
    this._el?.removeEventListener('focusin', this._onFocusIn)
    this._el?.removeEventListener('focusout', this._onFocusOut)
    this._focusedTab = null
    this._observer?.disconnect()
    this._observer = null
    this._resizeObserver?.disconnect()
    this._resizeObserver = null
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null) {
    // Leaving controlled mode keeps the last value the owner chose.
    if (name === 'selected-key' && newValue === null && oldValue !== null) this._selectedKey = oldValue
    if (!this.isConnected || !this._el) return
    this._patch()
    this._sync()
  }

  private _buildDom() {
    const el = document.createElement('div')
    el.className = 'tabs'
    adoptChildren(this, el)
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

  private _owns(node: Element) {
    return node.closest('.tabs') === this._el
  }

  private _tabs() {
    return Array.from(this._el!.querySelectorAll<HTMLElement>('.tab')).filter(tab => this._owns(tab))
  }

  private _isDisabled(tab: HTMLElement) {
    return tab.dataset.disabled === 'true' || (tab as HTMLButtonElement).disabled === true
  }

  private _isControlled() {
    return this.hasAttribute('selected-key')
  }

  /** The key that should be shown: controlled value, else the remembered key, else a fallback. */
  private _effectiveKey(enabled: HTMLElement[]) {
    if (this._isControlled()) return this.getAttribute('selected-key')!
    if (enabled.some(tab => tab.dataset.key === this._selectedKey)) return this._selectedKey
    const marked = enabled.find(tab => tab.closest('um-tab')?.hasAttribute('selected'))
    return (marked ?? enabled[0])?.dataset.key
  }

  private _queueSync() {
    if (this._syncQueued) return
    this._syncQueued = true
    queueMicrotask(() => {
      this._syncQueued = false
      if (this.isConnected && this._el) this._sync()
    })
  }

  private _sync() {
    const tabs = this._tabs()
    const enabled = tabs.filter(tab => !this._isDisabled(tab))
    const key = this._effectiveKey(enabled)
    const selected = enabled.find(tab => tab.dataset.key === key)
    if (!this._isControlled()) this._selectedKey = selected?.dataset.key
    const recoverFocus = this._focusedTab !== null && !enabled.includes(this._focusedTab)
      && (document.activeElement === this._focusedTab || document.activeElement === document.body)
    const focusTarget = enabled.includes(this._focusedTab!) ? this._focusedTab : selected ?? enabled[0]
    if (this._focusedTab && !enabled.includes(this._focusedTab)) this._focusedTab = null

    for (const tab of tabs) {
      const active = tab === selected
      const encodedKey = encodeURIComponent(tab.dataset.key ?? '')
      tab.id = `${this._id}-tab-${encodedKey}`
      tab.setAttribute('aria-controls', `${this._id}-panel-${encodedKey}`)
      if (active) {
        tab.setAttribute('aria-selected', 'true')
        tab.dataset.selected = 'true'
      } else {
        tab.setAttribute('aria-selected', 'false')
        delete tab.dataset.selected
      }
      tab.tabIndex = tab === focusTarget ? 0 : -1
    }

    const panels = Array.from(this._el!.querySelectorAll<HTMLElement>('.tab-panel'))
      .filter(panel => this._owns(panel))
    for (const panel of panels) {
      const hide = !selected || panel.dataset.key !== key
      panel.hidden = hide
      if (hide) panel.dataset.hidden = 'true'
      else delete panel.dataset.hidden
      // Authors may mark inactive <um-tab-panel> hosts as hidden; the host mirrors selection.
      panel.closest('um-tab-panel')?.toggleAttribute('hidden', hide)
      const encodedKey = encodeURIComponent(panel.dataset.key ?? '')
      panel.id = `${this._id}-panel-${encodedKey}`
      panel.setAttribute('aria-labelledby', `${this._id}-tab-${encodedKey}`)
    }

    this._updateCursor()
    if (recoverFocus) focusTarget?.focus()
  }

  private _updateCursor() {
    if (!this._el) return
    const variant = this.getAttribute('variant')
    const selectedTab = this._tabs().find(tab => tab.dataset.selected === 'true')
    const tablist = selectedTab?.closest<HTMLElement>('[role="tablist"]')
      ?? this._el.querySelector<HTMLElement>('[role="tablist"]')
    if (!tablist || !this._owns(tablist)) return

    if (!this._cursorEl) {
      this._cursorEl = document.createElement('span')
      this._cursorEl.className = 'tab-cursor'
      this._cursorEl.setAttribute('aria-hidden', 'true')
    }
    const cursor = this._cursorEl
    if (cursor.parentElement !== tablist) tablist.prepend(cursor)

    const visible = Boolean(selectedTab) && variant !== 'underlined'
    cursor.hidden = !visible
    if (!visible || !selectedTab) return

    cursor.style.left = `${selectedTab.offsetLeft}px`
    cursor.style.top = `${selectedTab.offsetTop}px`
    cursor.style.width = `${selectedTab.offsetWidth}px`
    cursor.style.height = `${selectedTab.offsetHeight}px`
    if (cursor.dataset.animated !== 'true') {
      requestAnimationFrame(() => cursor.setAttribute('data-animated', 'true'))
    }
  }

  private _targetTab(e: Event) {
    const tab = (e.target as Element | null)?.closest?.<HTMLElement>('.tab')
    return tab && this._owns(tab) ? tab : null
  }

  private _select(tab: HTMLElement) {
    const key = tab.dataset.key
    if (key === undefined || this._isDisabled(tab)) return
    const enabled = this._tabs().filter(item => !this._isDisabled(item))
    if (key === this._effectiveKey(enabled)) return
    if (!this._isControlled()) {
      this._selectedKey = key
      this._sync()
    }
    this.dispatchEvent(new CustomEvent('selection-change', { detail: { key }, bubbles: true }))
  }

  private _handleClick(e: Event) {
    if (e.defaultPrevented) return
    const tab = this._targetTab(e)
    if (tab) this._select(tab)
  }

  private _handleKeyDown(e: KeyboardEvent) {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return
    const tab = this._targetTab(e)
    if (!tab) return

    const list = tab.closest<HTMLElement>('[role="tablist"]')
    const tabs = this._tabs().filter(item =>
      !this._isDisabled(item) && item.closest('[role="tablist"]') === list)
    const currentIndex = tabs.indexOf(tab)
    if (currentIndex < 0) return

    const vertical = list?.getAttribute('aria-orientation') === 'vertical'
    const rtl = !vertical && list && getComputedStyle(list).direction === 'rtl'
    let newIndex: number | undefined
    if (e.key === (vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight')) {
      newIndex = (currentIndex + 1) % tabs.length
    } else if (e.key === (vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft')) {
      newIndex = (currentIndex - 1 + tabs.length) % tabs.length
    } else if (e.key === 'Home') {
      newIndex = 0
    } else if (e.key === 'End') {
      newIndex = tabs.length - 1
    }

    if (newIndex === undefined) return
    e.preventDefault()
    const newTab = tabs[newIndex]
    if (!newTab) return
    newTab.focus()
    if (this.getAttribute('keyboard-activation') !== 'manual') this._select(newTab)
  }
}

export class UmTabList extends HTMLElement {
  static observedAttributes = ['vertical', 'aria-label']

  private _el: HTMLElement | null = null

  connectedCallback() {
    if (!this._el) {
      const el = document.createElement('div')
      el.className = 'tabs-list'
      el.setAttribute('role', 'tablist')
      adoptChildren(this, el)
      this._el = el
      this.replaceChildren(el)
    }
    this._patch()
  }

  attributeChangedCallback() {
    if (this._el) this._patch()
  }

  private _patch() {
    const el = this._el!
    const ariaLabel = this.getAttribute('aria-label')
    if (ariaLabel) el.setAttribute('aria-label', ariaLabel)
    else el.removeAttribute('aria-label')
    const vertical = this.hasAttribute('vertical')
    if (vertical) el.dataset.vertical = ''
    else delete el.dataset.vertical
    el.setAttribute('aria-orientation', vertical ? 'vertical' : 'horizontal')
  }
}

export class UmTab extends HTMLElement {
  static observedAttributes = ['tab-id', 'selected', 'disabled']

  private _btn: HTMLButtonElement | null = null

  connectedCallback() {
    if (this._btn) return
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'tab'
    btn.setAttribute('role', 'tab')
    adoptChildren(this, btn)
    this._btn = btn
    this._patchId()
    this._patchDisabled()
    this._patchSelected()
    this.replaceChildren(btn)
  }

  attributeChangedCallback(name: string) {
    if (!this._btn) return
    if (name === 'tab-id') this._patchId()
    else if (name === 'disabled') this._patchDisabled()
    else this._patchSelected()
  }

  private _patchId() {
    const btn = this._btn!
    const id = this.getAttribute('tab-id') || ''
    btn.id = `tab-${id}`
    btn.setAttribute('aria-controls', `panel-${id}`)
    btn.dataset.key = id
  }

  private _patchDisabled() {
    const btn = this._btn!
    const disabled = this.hasAttribute('disabled')
    btn.disabled = disabled
    if (disabled) btn.dataset.disabled = 'true'
    else delete btn.dataset.disabled
  }

  /** Standalone selection state; an enclosing <um-tabs> overrides it when it synchronizes. */
  private _patchSelected() {
    const btn = this._btn!
    if (this.hasAttribute('selected')) {
      btn.setAttribute('aria-selected', 'true')
      btn.dataset.selected = 'true'
      btn.tabIndex = 0
    } else {
      btn.setAttribute('aria-selected', 'false')
      delete btn.dataset.selected
      btn.tabIndex = -1
    }
  }
}

export class UmTabPanel extends HTMLElement {
  static observedAttributes = ['tab-id', 'hidden']

  private _el: HTMLElement | null = null

  connectedCallback() {
    if (this._el) return
    const el = document.createElement('div')
    el.className = 'tab-panel'
    el.setAttribute('role', 'tabpanel')
    adoptChildren(this, el)
    this._el = el
    this._patch()
    this.replaceChildren(el)
  }

  attributeChangedCallback() {
    if (this._el) this._patch()
  }

  private _patch() {
    const el = this._el!
    const id = this.getAttribute('tab-id') || ''
    el.id = `panel-${id}`
    el.setAttribute('aria-labelledby', `tab-${id}`)
    el.dataset.key = id
    const isHidden = this.hasAttribute('hidden')
    el.hidden = isHidden
    if (isHidden) el.dataset.hidden = 'true'
    else delete el.dataset.hidden
  }
}
