import '@umstack/core/css/accordion'
import { CollectionState } from '@umstack/core'

const readKeys = (element: Element, name: string): string[] | undefined => {
  const raw = element.getAttribute(name)
  if (raw === null) return
  try {
    const value: unknown = JSON.parse(raw)
    return Array.isArray(value) ? value.filter((key): key is string => typeof key === 'string') : []
  } catch { return [] }
}

let nextItemId = 0
const SVG_NS = 'http://www.w3.org/2000/svg'

export class UmAccordion extends HTMLElement {
  static observedAttributes = [
    'variant', 'selection-mode', 'show-divider', 'compact', 'disable-animation',
    'selected-keys', 'default-selected-keys', 'disabled-keys', 'disallow-empty-selection',
  ]

  private _el: HTMLElement | null = null
  private readonly _state = new CollectionState()
  private readonly _seeded = new WeakSet<HTMLDetailsElement>()
  private _selectedKeys: string[] | undefined
  private _observer: MutationObserver | undefined
  private _syncQueued = false
  private readonly _onClick = (event: Event) => this._handleClick(event)
  private readonly _onToggle = (event: Event) => this._handleToggle(event)
  private readonly _onKeyDown = (event: KeyboardEvent) => this._handleKeyDown(event)

  get selectedKeys(): string[] { return this._el ? this._state.selectedKeys : [...(this._selectedKeys ?? readKeys(this, 'selected-keys') ?? this.defaultSelectedKeys)] }
  set selectedKeys(keys: Iterable<string> | undefined) {
    this._selectedKeys = keys === undefined ? undefined : [...keys]
    this._sync()
  }
  get defaultSelectedKeys(): string[] { return readKeys(this, 'default-selected-keys') ?? [] }
  set defaultSelectedKeys(keys: Iterable<string>) { this.setAttribute('default-selected-keys', JSON.stringify([...keys])) }
  get disabledKeys(): string[] { return readKeys(this, 'disabled-keys') ?? [] }
  set disabledKeys(keys: Iterable<string>) { this.setAttribute('disabled-keys', JSON.stringify([...keys])) }

  connectedCallback() {
    if (!this._el) this._buildDom()
    // `toggle` does not bubble, so it is observed in the capture phase.
    this._el!.addEventListener('toggle', this._onToggle, true)
    this._el!.addEventListener('keydown', this._onKeyDown)
    this._el!.addEventListener('click', this._onClick)
    this._observer = new MutationObserver(() => this._queueSync())
    this._observer.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-key', 'data-disabled'] })
    this._sync()
    this._queueSync()
  }

  disconnectedCallback() {
    this._el?.removeEventListener('toggle', this._onToggle, true)
    this._el?.removeEventListener('keydown', this._onKeyDown)
    this._el?.removeEventListener('click', this._onClick)
    this._observer?.disconnect()
  }

  attributeChangedCallback() {
    if (!this.isConnected || !this._el) return
    this._patch()
    this._sync()
  }

  private _buildDom() {
    const el = document.createElement('div')
    el.className = 'accordion'
    for (const child of Array.from(this.childNodes)) el.appendChild(child)
    this._el = el
    this.replaceChildren(el)
    this._patch()
  }

  private _patch() {
    const el = this._el!

    const variant = this.getAttribute('variant')
    if (variant) { el.dataset.variant = variant } else { delete el.dataset.variant }

    if (this.hasAttribute('show-divider')) { el.dataset.showDivider = 'true' } else { delete el.dataset.showDivider }
    if (this.hasAttribute('compact')) { el.dataset.compact = 'true' } else { delete el.dataset.compact }
    if (this.hasAttribute('disable-animation')) { el.dataset.disableAnimation = '' } else { delete el.dataset.disableAnimation }
  }

  private _owns(node: Element) {
    return node.closest('.accordion') === this._el
  }

  private _items() {
    return Array.from(this._el?.querySelectorAll<HTMLDetailsElement>('.accordion-item') ?? [])
      .filter(item => this._owns(item))
  }

  private _queueSync() {
    if (this._syncQueued) return
    this._syncQueued = true
    queueMicrotask(() => {
      this._syncQueued = false
      if (this.isConnected) this._sync()
    })
  }

  private _refresh() {
    const items = this._items()
    const controlledKeys = this._selectedKeys ?? readKeys(this, 'selected-keys')
    this._state.update({
      selectionMode: this.getAttribute('selection-mode') === 'single' ? 'single' : 'multiple',
      selectedKeys: controlledKeys,
      defaultSelectedKeys: readKeys(this, 'default-selected-keys'),
      disabledKeys: this.disabledKeys,
      disallowEmptySelection: this.hasAttribute('disallow-empty-selection'),
    }, items.map(item => ({ key: item.dataset.key!, textValue: '',
      disabled: item.closest('um-accordion-item')?.hasAttribute('disabled') })))
    for (const item of items) {
      if (this._seeded.has(item)) continue
      this._seeded.add(item)
      if (!this.hasAttribute('default-selected-keys') && item.open) this._state.setSelected(item.dataset.key!, true)
    }
    if (controlledKeys !== undefined) {
      const accepted = this._state.selectedKeys
      for (const item of items) this._state.setSelected(item.dataset.key!, false)
      for (const key of accepted) this._state.setSelected(key, true)
    }
    return items
  }

  private _sync() {
    if (!this._el) return
    for (const child of Array.from(this.childNodes)) if (child !== this._el) this._el.appendChild(child)
    const items = this._refresh()
    const selected = new Set(this._state.selectedKeys)
    for (const item of items) {
      const disabled = this._state.isDisabled(item.dataset.key!)
      const open = selected.has(item.dataset.key!)
      if (item.open !== open) item.open = open
      const trigger = item.querySelector<HTMLElement>(':scope > .accordion-trigger')!
      trigger.setAttribute('aria-expanded', String(open))
      trigger.tabIndex = disabled ? -1 : 0
      if (disabled) { if (item.dataset.disabled !== 'true') item.dataset.disabled = 'true'; trigger.setAttribute('aria-disabled', 'true') }
      else { delete item.dataset.disabled; trigger.removeAttribute('aria-disabled') }
    }
  }

  private _request(item: HTMLDetailsElement, open: boolean) {
    this._refresh()
    const key = item.dataset.key!
    if (this._state.selectedKeys.includes(key) === open) return
    const next = this._state.toggle(key)
    this._sync()
    if (next) this.dispatchEvent(new CustomEvent('selection-change', { detail: { keys: next }, bubbles: true, composed: true }))
  }

  private _handleClick(event: Event) {
    const target = event.target as Element
    const trigger = target.closest<HTMLElement>('.accordion-trigger')
    if (!trigger || !this._owns(trigger) || event.defaultPrevented) return
    if (target.closest('a, button, input, select, textarea')) return
    event.preventDefault()
    const item = trigger.parentElement as HTMLDetailsElement
    this._request(item, !item.open)
  }

  private _handleToggle(event: Event) {
    const item = event.target
    if (!(item instanceof HTMLDetailsElement) || !item.matches('.accordion-item') || !this._owns(item)) return
    this._request(item, item.open)
  }

  private _handleKeyDown(event: KeyboardEvent) {
    const trigger = event.target as Element
    if (!(trigger instanceof HTMLElement) || !trigger.matches('.accordion-trigger') || !this._owns(trigger)) return
    const triggers = Array.from(this._el!.querySelectorAll<HTMLElement>('.accordion-trigger'))
      .filter(item => this._owns(item) && item.getAttribute('aria-disabled') !== 'true')
    const index = triggers.indexOf(trigger)
    if (index < 0) return
    let next: number | undefined
    if (event.key === 'ArrowDown') next = (index + 1) % triggers.length
    else if (event.key === 'ArrowUp') next = (index - 1 + triggers.length) % triggers.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = triggers.length - 1
    if (next === undefined) return
    event.preventDefault()
    triggers[next].focus()
  }
}

export class UmAccordionItem extends HTMLElement {
  static observedAttributes = ['disabled', 'title', 'subtitle', 'item-key']

  private readonly _key = `accordion-item-${++nextItemId}`
  private _el: HTMLDetailsElement | null = null
  private _summary: HTMLElement | null = null
  private _titleWrapper: HTMLElement | null = null
  private _titleEl: HTMLElement | null = null
  private _subtitleEl: HTMLElement | null = null

  connectedCallback() {
    if (!this._el) this._build()
  }

  attributeChangedCallback() {
    if (this._el) this._patch()
  }

  private _build() {
    const details = document.createElement('details')
    details.className = 'accordion-item'
    details.dataset.key = this.getAttribute('item-key') ?? this._key
    details.open = this.hasAttribute('default-open')

    const summary = document.createElement('summary')
    summary.className = 'accordion-trigger'
    summary.addEventListener('click', (event) => {
      if (this.hasAttribute('disabled')) event.preventDefault()
    })
    summary.addEventListener('keydown', (event) => {
      if (this.hasAttribute('disabled') && (event.key === 'Enter' || event.key === ' ')) event.preventDefault()
    })
    details.addEventListener('toggle', () => {
      if (this.hasAttribute('disabled') && details.open && !this.closest('um-accordion')) details.open = false
    })

    const titleWrapper = document.createElement('span')
    titleWrapper.className = 'accordion-title-wrapper'
    const titleEl = document.createElement('span')
    titleEl.className = 'accordion-title'
    titleWrapper.appendChild(titleEl)

    const heading = document.createElement('h2')
    heading.className = 'accordion-heading'
    heading.appendChild(titleWrapper)
    summary.appendChild(heading)

    const iconSpan = document.createElement('span')
    iconSpan.className = 'accordion-trigger-icon'
    iconSpan.setAttribute('aria-hidden', 'true')
    const svg = document.createElementNS(SVG_NS, 'svg')
    svg.setAttribute('fill', 'none')
    svg.setAttribute('height', '1em')
    svg.setAttribute('viewBox', '0 0 24 24')
    svg.setAttribute('width', '1em')
    svg.setAttribute('stroke', 'currentColor')
    svg.setAttribute('stroke-linecap', 'round')
    svg.setAttribute('stroke-linejoin', 'round')
    svg.setAttribute('stroke-width', '1.5')
    const path = document.createElementNS(SVG_NS, 'path')
    path.setAttribute('d', 'M15.5 19l-7-7 7-7')
    svg.appendChild(path)
    iconSpan.appendChild(svg)
    summary.appendChild(iconSpan)
    details.appendChild(summary)

    // Authored children move (not clone) into the content region so their state survives.
    const content = document.createElement('div')
    content.className = 'accordion-content'
    for (const child of Array.from(this.childNodes)) content.appendChild(child)
    details.appendChild(content)

    this._el = details
    this._summary = summary
    this._titleWrapper = titleWrapper
    this._titleEl = titleEl
    this._patch()
    this.replaceChildren(details)
  }

  private _patch() {
    const details = this._el!
    const summary = this._summary!
    details.dataset.key = this.getAttribute('item-key') ?? this._key
    this._titleEl!.textContent = this.getAttribute('title') || ''

    const subtitle = this.getAttribute('subtitle')
    if (subtitle) {
      if (!this._subtitleEl) {
        this._subtitleEl = document.createElement('span')
        this._subtitleEl.className = 'accordion-subtitle'
      }
      this._subtitleEl.textContent = subtitle
      if (!this._subtitleEl.isConnected || this._subtitleEl.parentNode !== this._titleWrapper) {
        this._titleWrapper!.appendChild(this._subtitleEl)
      }
    } else {
      this._subtitleEl?.remove()
    }

    const disabled = this.hasAttribute('disabled')
    if (disabled) {
      details.dataset.disabled = 'true'
      details.open = false
      summary.tabIndex = -1
      summary.setAttribute('aria-disabled', 'true')
    } else {
      delete details.dataset.disabled
      summary.tabIndex = 0
      summary.removeAttribute('aria-disabled')
    }
  }
}
