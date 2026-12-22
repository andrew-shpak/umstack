import type { Orientation, SelectionMode } from './types.js'

export interface CollectionItem {
  key: string
  textValue: string
  disabled?: boolean
}

export interface CollectionOptions {
  selectionMode?: SelectionMode | 'none'
  selectedKeys?: Iterable<string>
  defaultSelectedKeys?: Iterable<string>
  disabledKeys?: Iterable<string>
  disabled?: boolean
  disallowEmptySelection?: boolean
  orientation?: Orientation
  loop?: boolean
  closeOnSelect?: boolean
  onSelectionChange?: (keys: string[]) => void
  onAction?: (key: string) => void
  onClose?: (reason: 'select' | 'escape' | 'tab') => void
}

/** Shared keyed selection; focus remains separate from selection. */
export class CollectionState {
  private options: CollectionOptions = {}
  private current = new Set<string>()
  private items = new Map<string, CollectionItem>()
  private orderedKeys: string[] = []
  private positions = new Map<string, number>()
  private disabled = new Set<string>()
  private initialized = false

  update(options: CollectionOptions, items: readonly CollectionItem[]) {
    this.options = { ...options, selectedKeys: options.selectedKeys === undefined ? undefined : [...options.selectedKeys] }
    this.items = new Map()
    this.orderedKeys = []
    this.positions = new Map()
    for (const item of items) {
      // Replacing duplicate metadata must retain the key's first position.
      if (!this.items.has(item.key)) {
        this.positions.set(item.key, this.orderedKeys.length)
        this.orderedKeys.push(item.key)
      }
      this.items.set(item.key, item)
    }
    this.disabled = new Set(options.disabledKeys)
    if (!this.initialized) {
      this.current = new Set(options.defaultSelectedKeys)
      this.initialized = true
    }
  }

  get mode() { return this.options.selectionMode ?? 'none' }
  get selectedKeys(): string[] {
    if (this.mode === 'none') return []
    const keys = new Set<string>()
    for (const key of this.options.selectedKeys ?? this.current) {
      if (!this.items.has(key)) continue
      keys.add(key)
      if (this.mode === 'single') break
    }
    return [...keys]
  }
  isDisabled(key: string) { return Boolean(this.options.disabled || this.disabled.has(key) || this.items.get(key)?.disabled) }

  /** Reflect an explicitly changed child selection prop without sending a user notification. */
  setSelected(key: string, selected: boolean) {
    if (selected) {
      if (this.mode === 'single') this.current.clear()
      this.current.add(key)
    } else this.current.delete(key)
  }

  private accept(next: Set<string>): string[] | undefined {
    const previous = this.selectedKeys
    if (this.options.disallowEmptySelection && !next.size) return
    if (previous.length === next.size && previous.every(key => next.has(key))) return
    if (this.options.selectedKeys === undefined) this.current = next
    return [...next]
  }

  toggle(key: string): string[] | undefined {
    if (this.mode === 'none' || !this.items.has(key) || this.isDisabled(key)) return
    const next = new Set(this.selectedKeys)
    if (next.has(key)) next.delete(key)
    else {
      if (this.mode === 'single') next.clear()
      next.add(key)
    }
    return this.accept(next)
  }

  selectRange(from: string, to: string, baseline: Iterable<string> = this.selectedKeys): string[] | undefined {
    if (this.mode !== 'multiple' || this.options.disabled) return
    const start = this.positions.get(from)
    const end = this.positions.get(to)
    if (start === undefined || end === undefined) return
    const next = new Set<string>()
    for (const key of baseline) { if (this.items.has(key)) next.add(key) }
    for (const key of this.selectedKeys) { if (this.isDisabled(key)) next.add(key) }
    for (let index = Math.min(start, end); index <= Math.max(start, end); index++) {
      const key = this.orderedKeys[index]!
      if (!this.isDisabled(key)) next.add(key)
    }
    return this.accept(next)
  }

  toggleAll(): string[] | undefined {
    if (this.mode !== 'multiple' || this.options.disabled) return
    const keys = this.orderedKeys.filter(key => !this.isDisabled(key))
    const next = new Set(this.selectedKeys)
    const clear = keys.every(key => next.has(key)) && !this.options.disallowEmptySelection
    for (const key of keys) { if (clear) next.delete(key); else next.add(key) }
    return this.accept(next)
  }
}

/** Buffered, accent-insensitive label navigation with repeated-character cycling. */
export class CollectionTypeahead {
  private query = ''
  private lastTime = 0
  reset() { this.query = ''; this.lastTime = 0 }

  search(items: readonly CollectionItem[], current: string | undefined, character: string, time = Date.now()): string | undefined {
    const normalize = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase()
    if (time - this.lastTime > 500) this.query = ''
    this.lastTime = time
    this.query += normalize(character)
    const repeated = [...this.query].every(letter => letter === this.query[0])
    const query = repeated ? this.query[0]! : this.query
    const start = items.findIndex(item => item.key === current)
    for (let offset = repeated || this.query.length === 1 ? 1 : 0; offset <= items.length; offset++) {
      const item = items[(start + offset + items.length) % items.length]
      if (item && normalize(item.textValue.trim()).startsWith(query)) return item.key
    }
    return undefined
  }
}

/** DOM behavior shared by framework adapters. Metadata is authored by the adapter; this owns ARIA and focus. */
export class CollectionController {
  readonly state = new CollectionState()
  private options: CollectionOptions = {}
  private nodes = new Map<string, HTMLElement>()
  private seeds = new Map<HTMLElement, { key: string; selected: string | null }>()
  private typeahead = new CollectionTypeahead()
  private focused: HTMLElement | undefined
  private focusInside = false
  private anchor: string | undefined
  private rangeBaseline: string[] | undefined

  constructor(private root: HTMLElement, private kind: 'listbox' | 'menu') {}

  update(options: CollectionOptions) {
    this.options = options
    const nodes = [...this.root.querySelectorAll<HTMLElement>('[data-collection-item]')]
      .filter(node => node.closest('[data-collection]') === this.root)
    this.nodes = new Map(nodes.map(node => [node.dataset.key!, node]))
    const items = nodes.map(node => ({ key: node.dataset.key!, textValue: node.dataset.textValue ?? node.textContent ?? '', disabled: node.hasAttribute('data-item-disabled') }))
    this.state.update({ ...options, defaultSelectedKeys: options.defaultSelectedKeys ?? nodes.filter(node => node.getAttribute('data-selected-prop') === 'true').map(node => node.dataset.key!) }, items)
    for (const node of nodes) {
      const selected = node.getAttribute('data-selected-prop')
      const previous = this.seeds.get(node)
      if (selected !== null && ((previous && (previous.selected !== selected || previous.key !== node.dataset.key))
        || (!this.seeds.has(node) && selected === 'true' && options.defaultSelectedKeys === undefined))) this.state.setSelected(node.dataset.key!, selected === 'true')
    }
    this.seeds = new Map(nodes.map(node => [node, { key: node.dataset.key!, selected: node.getAttribute('data-selected-prop') }]))
    this.paint()
  }

  private candidates(): CollectionItem[] {
    return [...this.nodes].filter(([key]) => !this.options.disabled && (this.kind === 'menu' || !this.state.isDisabled(key)))
      .map(([key, node]) => ({ key, textValue: node.dataset.textValue ?? node.textContent ?? '' }))
  }

  private paint() {
    const selected = new Set(this.state.selectedKeys)
    const focusedKey = this.focused?.dataset.key
    const candidates = this.candidates()
    const active = candidates.find(item => item.key === focusedKey)?.key
      ?? candidates.find(item => selected.has(item.key) && !this.state.isDisabled(item.key))?.key
      ?? candidates.find(item => !this.state.isDisabled(item.key))?.key ?? candidates[0]?.key
    this.root.tabIndex = active !== undefined || this.options.disabled ? -1 : 0
    this.root.setAttribute('aria-orientation', this.options.orientation ?? 'vertical')
    if (this.options.disabled) this.root.setAttribute('aria-disabled', 'true')
    else this.root.removeAttribute('aria-disabled')
    if (this.kind === 'listbox' && this.state.mode === 'multiple') this.root.setAttribute('aria-multiselectable', 'true')
    else this.root.removeAttribute('aria-multiselectable')
    for (const [key, node] of this.nodes) {
      const disabled = this.state.isDisabled(key)
      const isSelected = selected.has(key)
      node.tabIndex = key === active ? 0 : -1
      node.setAttribute('role', this.kind === 'listbox' ? 'option' : this.state.mode === 'multiple' ? 'menuitemcheckbox' : this.state.mode === 'single' ? 'menuitemradio' : 'menuitem')
      if (disabled) { node.dataset.disabled = 'true'; node.setAttribute('aria-disabled', 'true') }
      else { delete node.dataset.disabled; node.removeAttribute('aria-disabled') }
      if (isSelected) node.dataset.selected = 'true'
      else delete node.dataset.selected
      node.removeAttribute(this.kind === 'listbox' ? 'aria-checked' : 'aria-selected')
      const attribute = this.kind === 'listbox' ? 'aria-selected' : 'aria-checked'
      if (this.state.mode === 'none') node.removeAttribute(attribute)
      else node.setAttribute(attribute, String(isSelected))
    }
    const lostFocus = this.focused && !this.root.contains(this.focused) && document.activeElement === document.body
    const disabledFocus = this.focused === document.activeElement && !candidates.some(item => item.key === focusedKey)
    const populatedFocus = document.activeElement === this.root && active !== undefined
    if (!this.options.disabled && this.focusInside && (lostFocus || disabledFocus || populatedFocus)) this.focus(active)
  }

  focus(key?: string, options?: FocusOptions) {
    const node = key !== undefined ? this.nodes.get(key) : [...this.nodes.values()].find(item => item.tabIndex === 0)
    const target = node ?? this.root
    target.focus(options)
    if (!options?.preventScroll) node?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  }

  focusIn(event: FocusEvent) {
    if (event.target === this.root) {
      this.focusInside = true
      this.focused = undefined
      this.paint()
      return
    }
    const node = this.eventItem(event)
    if (!node) return
    this.focused = node
    this.focusInside = true
    this.paint()
  }
  focusOut(event: FocusEvent) {
    if (!event.relatedTarget || !this.root.contains(event.relatedTarget as Node)) {
      this.focusInside = false
      this.typeahead.reset()
      this.rangeBaseline = undefined
    }
  }

  private eventItem(event: Event): HTMLElement | undefined {
    const target = event.target
    if (!(target instanceof Element) || target.closest('[data-collection]') !== this.root) return
    const item = target.closest<HTMLElement>('[data-collection-item]')
    if (!item || this.nodes.get(item.dataset.key!) !== item) return
    const interactive = target.closest('button, input, select, textarea, a[href], [contenteditable="true"]')
    return interactive && interactive !== item ? undefined : item
  }

  private notify(next: string[] | undefined) {
    this.paint()
    if (next) this.options.onSelectionChange?.(next)
  }

  private activate(node: HTMLElement, range = false) {
    const key = node.dataset.key!
    if (this.state.isDisabled(key)) return
    if (range && this.anchor !== undefined) {
      this.rangeBaseline ??= this.state.selectedKeys
      this.notify(this.state.selectRange(this.anchor, key, this.rangeBaseline))
    } else {
      this.notify(this.state.toggle(key))
      this.anchor = key
      this.rangeBaseline = undefined
    }
    node.dispatchEvent(new CustomEvent('collectionaction', { detail: { key } }))
    this.options.onAction?.(key)
    if (this.kind === 'menu' && this.options.closeOnSelect !== false) this.options.onClose?.('select')
  }

  click(event: MouseEvent) {
    const node = this.eventItem(event)
    if (!node || event.defaultPrevented) return
    if (this.state.isDisabled(node.dataset.key!)) { event.preventDefault(); return }
    this.typeahead.reset()
    this.focus(node.dataset.key)
    this.activate(node, event.shiftKey)
  }

  keydown(event: KeyboardEvent) {
    const node = this.eventItem(event)
    if (!node || event.defaultPrevented || event.isComposing || this.options.disabled) return
    const key = node.dataset.key!
    if (event.key === 'Escape' && this.kind === 'menu') {
      event.preventDefault(); this.typeahead.reset(); this.options.onClose?.('escape'); return
    }
    if (event.key === 'Tab') { this.typeahead.reset(); if (this.kind === 'menu') this.options.onClose?.('tab'); return }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'a' && this.state.mode === 'multiple') {
      event.preventDefault(); this.rangeBaseline = undefined; this.notify(this.state.toggleAll()); return
    }
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault(); this.typeahead.reset(); if (!event.repeat) this.activate(node, event.shiftKey); return
    }
    const items = this.candidates()
    const index = items.findIndex(item => item.key === key)
    const horizontal = this.options.orientation === 'horizontal'
    const rtl = getComputedStyle(this.root).direction === 'rtl'
    const forward = horizontal ? rtl ? 'ArrowLeft' : 'ArrowRight' : 'ArrowDown'
    const backward = horizontal ? rtl ? 'ArrowRight' : 'ArrowLeft' : 'ArrowUp'
    let next: string | undefined
    if (event.key === 'Home') next = items[0]?.key
    else if (event.key === 'End') next = items.at(-1)?.key
    else if (event.key === forward || event.key === backward) {
      const offset = event.key === forward ? 1 : -1
      const position = index + offset
      next = items[this.options.loop === false ? Math.max(0, Math.min(position, items.length - 1)) : (position + items.length) % items.length]?.key
    } else if (event.key.length === 1) next = this.typeahead.search(items, key, event.key)
    if (next === undefined) return
    event.preventDefault()
    if (event.key.length > 1) this.typeahead.reset()
    if (event.shiftKey && this.state.mode === 'multiple') {
      this.anchor ??= key
      this.rangeBaseline ??= this.state.selectedKeys
      this.notify(this.state.selectRange(this.anchor, next, this.rangeBaseline))
    } else this.rangeBaseline = undefined
    this.focus(next)
  }
}
