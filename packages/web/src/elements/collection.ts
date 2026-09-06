import { CollectionController } from '@umstack/core'
import type { CollectionOptions } from '@umstack/core'

const readKeys = (element: Element, name: string): string[] | undefined => {
  const raw = element.getAttribute(name)
  if (raw === null) return
  try {
    const keys: unknown = JSON.parse(raw)
    return Array.isArray(keys) ? keys.filter((key): key is string => typeof key === 'string') : []
  } catch { return [] }
}

function moveContent(host: HTMLElement, container: HTMLElement, prefix: Node[] = []) {
  if (container.parentNode !== host) {
    container.replaceChildren(...prefix, ...host.childNodes)
    host.replaceChildren(container)
  } else {
    const additions = [...host.childNodes].filter(node => node !== container)
    if (additions.length) container.append(...additions)
  }
}

function watchContent(host: HTMLElement, container: HTMLElement, prefix: Node[] = []) {
  const observer = new MutationObserver(() => moveContent(host, container, prefix))
  observer.observe(host, { childList: true })
  return observer
}

export abstract class CollectionElement extends HTMLElement {
  protected abstract readonly kind: 'listbox' | 'menu'
  static observedAttributes = ['selection-mode', 'selected-keys', 'default-selected-keys', 'disabled-keys',
    'disabled', 'disallow-empty-selection', 'orientation', 'loop', 'close-on-select', 'label', 'aria-label', 'aria-labelledby']
  private _wrapper: HTMLDivElement | undefined
  private _controller: CollectionController | undefined
  private _observer: MutationObserver | undefined
  private _lifecycle: AbortController | undefined
  private _selectedKeys: string[] | undefined
  private _disabledKeys: string[] | undefined

  get selectedKeys(): string[] { return this._controller?.state.selectedKeys ?? [...(this._selectedKeys ?? readKeys(this, 'selected-keys') ?? this.defaultSelectedKeys)] }
  set selectedKeys(keys: Iterable<string>) { this._selectedKeys = [...keys]; this.syncCollection() }
  get defaultSelectedKeys(): string[] { return readKeys(this, 'default-selected-keys') ?? [] }
  set defaultSelectedKeys(keys: Iterable<string>) { this.setAttribute('default-selected-keys', JSON.stringify([...keys])) }
  get disabledKeys(): string[] { return [...(this._disabledKeys ?? readKeys(this, 'disabled-keys') ?? [])] }
  set disabledKeys(keys: Iterable<string>) { this._disabledKeys = [...keys]; this.syncCollection() }

  connectedCallback() {
    if (!this._wrapper) {
      this._wrapper = document.createElement('div')
      this._wrapper.className = this.kind
      this._wrapper.setAttribute('role', this.kind)
      this._wrapper.dataset.collection = this.kind
      this._wrapper.append(...this.childNodes)
      this.replaceChildren(this._wrapper)
      this._controller = new CollectionController(this._wrapper, this.kind)
      this._selectedKeys ??= readKeys(this, 'selected-keys')
    }
    this._lifecycle?.abort()
    this._lifecycle = new AbortController()
    const { signal } = this._lifecycle
    this._wrapper.addEventListener('click', event => this._controller!.click(event), { signal })
    this._wrapper.addEventListener('keydown', event => this._controller!.keydown(event), { signal })
    this._wrapper.addEventListener('focusin', event => this._controller!.focusIn(event), { signal })
    this._wrapper.addEventListener('focusout', event => this._controller!.focusOut(event), { signal })
    this._observer?.disconnect()
    this._observer = new MutationObserver(() => {
      moveContent(this, this._wrapper!)
      this.syncCollection()
    })
    this._observer.observe(this, { subtree: true, childList: true, characterData: true })
    this.syncCollection()
  }

  disconnectedCallback() { this._observer?.disconnect(); this._lifecycle?.abort() }
  attributeChangedCallback(name: string) {
    if (name === 'selected-keys') this._selectedKeys = readKeys(this, 'selected-keys') ?? []
    this.syncCollection()
  }
  override focus(options?: FocusOptions) { this._controller?.focus(undefined, options) }

  /** @internal Refresh descendant metadata without rebuilding content. */
  syncCollection() {
    if (!this._wrapper || !this._controller) return
    const label = this.getAttribute('aria-label') ?? this.getAttribute('label')
    if (label) this._wrapper.setAttribute('aria-label', label)
    else this._wrapper.removeAttribute('aria-label')
    const labelledby = this.getAttribute('aria-labelledby')
    if (labelledby) this._wrapper.setAttribute('aria-labelledby', labelledby)
    else this._wrapper.removeAttribute('aria-labelledby')
    this._controller.update({
      selectionMode: (this.getAttribute('selection-mode') ?? 'none') as CollectionOptions['selectionMode'],
      selectedKeys: this._selectedKeys,
      defaultSelectedKeys: readKeys(this, 'default-selected-keys'),
      disabledKeys: this.disabledKeys,
      disabled: this.hasAttribute('disabled'),
      disallowEmptySelection: this.hasAttribute('disallow-empty-selection'),
      orientation: (this.getAttribute('orientation') ?? 'vertical') as CollectionOptions['orientation'],
      loop: this.getAttribute('loop') !== 'false',
      closeOnSelect: this.getAttribute('close-on-select') !== 'false',
      onSelectionChange: selectedKeys => {
        if (this._selectedKeys !== undefined) { this._selectedKeys = selectedKeys; this.syncCollection() }
        this.dispatchEvent(new CustomEvent('um-selection-change', { detail: { selectedKeys }, bubbles: true, composed: true }))
      },
      onAction: key => this.dispatchEvent(new CustomEvent('um-action', { detail: { key }, bubbles: true, composed: true })),
      onClose: reason => this.dispatchEvent(new CustomEvent('um-close', { detail: { reason }, bubbles: true, composed: true })),
    })
  }
}

let nextItem = 0

export abstract class CollectionItemElement extends HTMLElement {
  protected abstract readonly kind: 'listbox' | 'menu'
  static observedAttributes = ['id', 'value', 'text-value', 'selected', 'active', 'disabled', 'danger']
  private _item: HTMLDivElement | undefined
  private _key = `um-item-${++nextItem}`
  private _observer: MutationObserver | undefined

  connectedCallback() {
    if (!this._item) {
      this._item = document.createElement('div')
      this._item.className = `${this.kind}-item`
      this._item.setAttribute('data-collection-item', '')
      this._item.append(...this.childNodes)
      this.replaceChildren(this._item)
    }
    this._patch()
    this._observer?.disconnect()
    this._observer = watchContent(this, this._item)
  }
  disconnectedCallback() { this._observer?.disconnect() }
  attributeChangedCallback() { this._patch() }

  private _patch() {
    if (!this._item) return
    const item = this._item
    item.setAttribute('role', this.kind === 'listbox' ? 'option' : 'menuitem')
    item.dataset.key = this.getAttribute('value') ?? (this.id || this._key)
    const text = this.getAttribute('text-value')
    if (text !== null) item.dataset.textValue = text
    else delete item.dataset.textValue
    const selected = this.hasAttribute('selected')
    const disabled = this.hasAttribute('disabled')
    item.dataset.selectedProp = String(selected)
    item.toggleAttribute('data-item-disabled', disabled)
    for (const key of ['selected', 'active', 'disabled', 'danger']) {
      if (this.hasAttribute(key)) item.setAttribute(`data-${key}`, 'true')
      else item.removeAttribute(`data-${key}`)
    }
    item.tabIndex = disabled ? -1 : 0
    if (disabled) item.setAttribute('aria-disabled', 'true')
    else item.removeAttribute('aria-disabled')
    if (this.kind === 'listbox') item.setAttribute('aria-selected', String(selected))
    this.closest<CollectionElement>('um-listbox, um-menu')?.syncCollection?.()
  }
}

export abstract class CollectionSectionElement extends HTMLElement {
  protected abstract readonly kind: 'listbox' | 'menu'
  static observedAttributes = ['title', 'aria-label']
  private _section: HTMLDivElement | undefined
  private _title: HTMLDivElement | undefined
  private _observer: MutationObserver | undefined

  connectedCallback() {
    if (!this._section) {
      this._section = document.createElement('div')
      this._section.className = `${this.kind}-section`
      this._section.setAttribute('role', 'group')
      this._title = document.createElement('div')
      this._title.className = `${this.kind}-section-title`
      this._section.append(this._title, ...this.childNodes)
      this.replaceChildren(this._section)
    }
    this._patch()
    this._observer?.disconnect()
    this._observer = watchContent(this, this._section, [this._title!])
  }
  disconnectedCallback() { this._observer?.disconnect() }
  attributeChangedCallback() { this._patch() }
  private _patch() {
    if (!this._section || !this._title) return
    this._title.textContent = this.getAttribute('title') ?? ''
    this._title.hidden = !this._title.textContent
    const label = this.getAttribute('aria-label') ?? this.getAttribute('title')
    if (label) this._section.setAttribute('aria-label', label)
    else this._section.removeAttribute('aria-label')
  }
}
