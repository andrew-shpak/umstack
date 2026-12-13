import { CollectionState } from './collection.js'
import type { AutocompleteItem, SelectionMode, ValidationBehavior } from './types.js'

export interface AutocompleteOptions {
  items?: readonly AutocompleteItem[]
  selectionMode?: SelectionMode
  selectedKeys?: readonly string[]
  defaultSelectedKeys?: readonly string[]
  inputValue?: string
  defaultInputValue?: string
  open?: boolean
  defaultOpen?: boolean
  disabledKeys?: readonly string[]
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  allowsCustomValue?: boolean
  locale?: string
  filter?: false | ((text: string, query: string) => boolean)
  loading?: boolean
  menuTrigger?: 'focus' | 'input' | 'manual'
  virtualized?: boolean
  itemHeight?: number
  maxListboxHeight?: number
  name?: string
  label?: string
  errorMessage?: string
  validationBehavior?: ValidationBehavior
  onSelectionChange?: (keys: string[]) => void
  onInputChange?: (value: string) => void
  onOpenChange?: (open: boolean) => void
}
export interface AutocompleteRow {
  key: string
  section?: string
  heading?: string
  item?: AutocompleteItem
  position?: number
}
export interface AutocompleteWindow {
  rows: AutocompleteRow[]
  before: number
  after: number
  total: number
}

function normalizeSearchText(value: string, locale?: string) {
  return value.toLocaleLowerCase(locale).normalize('NFD').replace(/\p{Diacritic}/gu, '')
}

export function autocompleteContains(text: string, query: string, locale?: string) {
  return normalizeSearchText(text, locale).includes(normalizeSearchText(query, locale))
}

/** Selection is keyed; input text and the active suggestion have independent state. */
export class AutocompleteState {
  options: AutocompleteOptions
  readonly collection = new CollectionState()
  private keys: string[]
  private text: string
  private opened: boolean
  private editing = false
  private pendingSelection = false
  private lastSelection = ''
  private cache = new Map<string, AutocompleteItem>()
  private currentItems: AutocompleteItem[] = []
  private listeners = new Set<() => void>()
  private notifications: (() => void)[] | undefined
  private inputting = false
  activeKey: string | undefined

  constructor(options: AutocompleteOptions = {}) {
    this.options = options
    this.keys = [...options.defaultSelectedKeys ?? []]
    this.text = options.defaultInputValue ?? ''
    this.opened = options.defaultOpen ?? false
    this.sync(options)
    if (options.defaultInputValue !== undefined) { this.text = options.defaultInputValue; this.editing = true }
  }
  /** Synchronize native controls before consumers observe a completed user change. */
  subscribe(listener: () => void) {
    this.listeners.add(listener)
    return () => { this.listeners.delete(listener) }
  }
  private change(update: () => void) {
    if (this.notifications) { update(); return }
    const notifications: (() => void)[] = []
    this.notifications = notifications
    try { update(); this.sync(this.options) } finally { this.notifications = undefined }
    for (const listener of this.listeners) listener()
    for (const notify of notifications) notify()
  }
  private notify(callback: () => void) { this.notifications!.push(callback) }
  get multiple() { return this.options.selectionMode === 'multiple' }
  get editable() { return !this.options.disabled && !this.options.readOnly }
  get selectedKeys() { return [...new Set(this.options.selectedKeys ?? this.keys)].slice(0, this.multiple ? undefined : 1) }
  get selectedItems() { return this.selectedKeys.map(key => this.cache.get(key) ?? { value: key, label: key }) }
  get inputValue() { return this.options.inputValue ?? this.text }
  get isOpen() { return this.editable && (this.options.open ?? this.opened) }
  get itemHeight() { return Math.max(24, Number.isFinite(this.options.itemHeight) ? this.options.itemHeight! : 40) }
  get maxListboxHeight() { return Math.max(this.itemHeight, Number.isFinite(this.options.maxListboxHeight) ? this.options.maxListboxHeight! : 256) }
  get virtualized() { return this.options.virtualized ?? this.currentItems.length > 50 }
  get filteredItems() {
    const query = !this.multiple && !this.editing ? '' : this.inputValue
    if (!query || this.options.filter === false || !this.currentItems.length) return [...this.currentItems]
    const { filter, locale } = this.options
    if (filter) return this.currentItems.filter(item => filter.call(this.options, item.textValue ?? item.label, query))
    const normalizedQuery = normalizeSearchText(query, locale)
    return this.currentItems.filter(item => normalizeSearchText(item.textValue ?? item.label, locale).includes(normalizedQuery))
  }
  get rows(): AutocompleteRow[] {
    return this.createWindow(this.filteredItems).rows
  }
  window(scrollTop = 0): AutocompleteWindow {
    return this.createWindow(this.filteredItems, this.virtualized ? scrollTop : undefined)
  }
  private createWindow(items: AutocompleteItem[], scrollTop?: number): AutocompleteWindow {
    const groups = new Map<string | undefined, AutocompleteItem[]>()
    let headings = 0
    for (const item of items) {
      let group = groups.get(item.section)
      if (!group) {
        if (item.section) headings++
        group = []
        groups.set(item.section, group)
      }
      group.push(item)
    }
    const length = items.length + headings
    const start = scrollTop === undefined ? 0 : Math.max(0, Math.min(length - 1, Math.floor(scrollTop / this.itemHeight)) - 2)
    const end = scrollTop === undefined ? length : Math.min(length, start + Math.ceil(this.maxListboxHeight / this.itemHeight) + 5)
    const rows: AutocompleteRow[] = []
    let offset = 0
    let position = 0
    for (const [section, group] of groups) {
      if (section) {
        if (offset >= start && offset < end) rows.push({ key: `section:${section}`, section, heading: section })
        offset++
      }
      // Skip offscreen items without allocating their row metadata.
      for (let index = Math.max(0, start - offset); index < Math.min(group.length, end - offset); index++) {
        const item = group[index]!
        rows.push({ key: `item:${item.value}`, section, item, position: position + index + 1 })
      }
      offset += group.length
      position += group.length
      if (offset >= end) break
    }
    return { rows, before: start * this.itemHeight, after: (length - end) * this.itemHeight, total: items.length }
  }
  get formValues() {
    if (this.multiple) return this.selectedKeys
    if (this.options.allowsCustomValue) return this.inputValue ? [this.inputValue] : []
    return this.selectedItems[0]?.label === this.inputValue ? this.selectedKeys : []
  }
  get validationMessage() {
    if (!this.editable) return ''
    if (this.options.errorMessage) return this.options.errorMessage
    if (this.options.required && !this.formValues.length) return this.multiple ? 'Select at least one option.' : 'Select an option.'
    if (!this.multiple && this.inputValue && !this.formValues.length) return 'Choose an option from the list.'
    return ''
  }
  sync(options: AutocompleteOptions) {
    this.options = options
    this.currentItems = [...new Map((options.items ?? []).map(item => [item.value, item])).values()]
    // Keep only selected metadata when asynchronous results replace the list.
    const selected = new Set(this.selectedKeys)
    this.cache = new Map([...this.cache].filter(([key]) => selected.has(key)))
    for (const item of this.currentItems) this.cache.set(item.value, item)
    for (const key of selected) if (!this.cache.has(key)) this.cache.set(key, { value: key, label: key })
    this.updateCollection()
    const signature = JSON.stringify(this.selectedItems.map(item => [item.value, item.label]))
    if (!this.multiple && (signature !== this.lastSelection || this.pendingSelection)) {
      // Accepting a controlled clear while typing must retain the user's draft.
      if (!(this.inputting && this.editing && !this.selectedKeys.length)) {
        this.text = this.selectedItems[0]?.label ?? ''
        this.editing = false
      }
    }
    this.lastSelection = signature
    this.pendingSelection = false
    if (this.activeKey !== undefined) {
      const filtered = this.filteredItems
      if (!filtered.some(item => item.value === this.activeKey && !this.isDisabled(item.value))) {
        this.activeKey = filtered.find(item => !this.isDisabled(item.value))?.value
      }
    }
    if (!this.notifications) for (const listener of this.listeners) listener()
  }
  private updateCollection() {
    this.collection.update({ selectionMode: this.multiple ? 'multiple' : 'single', selectedKeys: this.selectedKeys,
      disabled: !this.editable, disabledKeys: this.options.disabledKeys }, [...this.cache.values()].map(item => ({ key: item.value, textValue: item.textValue ?? item.label, disabled: item.disabled })))
  }
  isDisabled(key: string) { return this.collection.isDisabled(key) }
  setSelectedKeys(keys: readonly string[]) {
    this.keys = [...keys]
    this.pendingSelection = true
    this.sync(this.options)
  }
  setInputValue(value: string) { this.text = value; this.editing = true; this.activeKey = undefined }
  setOpen(value: boolean) { this.opened = value; if (!value) this.activeKey = undefined }
  requestOpen(value: boolean) {
    if (value && !this.editable || value === this.isOpen) return
    this.change(() => {
      this.setOpen(value)
      this.notify(() => this.options.onOpenChange?.(value))
    })
  }
  private selection(keys: string[]) {
    const changed = JSON.stringify(keys) !== JSON.stringify(this.selectedKeys)
    if (this.options.selectedKeys === undefined) this.keys = keys
    this.updateCollection()
    if (changed) this.notify(() => this.options.onSelectionChange?.([...keys]))
  }
  private query(value: string) {
    const changed = value !== this.inputValue
    this.text = value
    if (changed) this.notify(() => this.options.onInputChange?.(value))
  }
  input(value: string) {
    if (!this.editable) return
    this.inputting = true
    try {
      this.change(() => {
        this.editing = true
        this.activeKey = undefined
        if (!this.multiple && this.selectedKeys.length) this.selection([])
        this.query(value)
        this.lastSelection = JSON.stringify(this.selectedItems.map(item => [item.value, item.label]))
        if (this.options.menuTrigger !== 'manual') this.requestOpen(true)
      })
    } finally { this.inputting = false }
  }
  select(key: string) {
    if (!this.editable || this.isDisabled(key) || !this.currentItems.some(item => item.value === key)) return
    this.change(() => {
      const next = this.multiple ? this.collection.toggle(key) : [key]
      if (next) this.selection(next)
      this.editing = false
      this.pendingSelection = !this.multiple
      this.query(this.multiple ? '' : this.cache.get(key)!.label)
      if (!this.multiple) this.requestOpen(false)
      this.activeKey = undefined
    })
  }
  remove(key: string) {
    if (!this.editable || this.isDisabled(key) || !this.selectedKeys.includes(key)) return
    this.change(() => this.selection(this.selectedKeys.filter(value => value !== key)))
  }
  clear() {
    if (!this.editable) return
    this.change(() => {
      this.selection(this.selectedKeys.filter(key => this.isDisabled(key)))
      this.query('')
      this.editing = false
      this.activeKey = undefined
      this.pendingSelection = !this.multiple
    })
  }
  navigate(direction: -1 | 1 | 'first' | 'last') {
    if (!this.editable) return
    this.requestOpen(true)
    const items = this.filteredItems.filter(item => !this.isDisabled(item.value))
    const current = items.findIndex(item => item.value === this.activeKey)
    const index = direction === 'first' ? 0 : direction === 'last' ? items.length - 1 : current < 0 ? (direction === 1 ? 0 : items.length - 1) : Math.max(0, Math.min(items.length - 1, current + direction))
    this.activeKey = items[index]?.value
  }
  reset() {
    this.keys = [...this.options.defaultSelectedKeys ?? []]
    this.text = this.options.defaultInputValue ?? ''
    this.editing = this.options.defaultInputValue !== undefined
    this.opened = false
    this.activeKey = undefined
    this.pendingSelection = true
    this.sync(this.options)
    if (this.options.defaultInputValue !== undefined) { this.text = this.options.defaultInputValue; this.editing = true }
  }
}
