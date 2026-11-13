import '@umstack/core/css/autocomplete'
import { AutocompleteController, AutocompleteState } from '@umstack/core'
import type { AutocompleteItem, AutocompleteOptions, ValidationBehavior } from '@umstack/core'
import { createXIcon } from '../icons.js'

let nextId = 0
export type AutocompleteItemRenderer = (item: AutocompleteItem, selected: boolean) => Node | string
export type AutocompleteTagRenderer = (item: AutocompleteItem) => Node | string
function strings(value: string | null): string[] {
  try { const parsed: unknown = JSON.parse(value ?? '[]'); return Array.isArray(parsed) ? parsed.filter((key): key is string => typeof key === 'string') : [] } catch { return [] }
}
function items(value: string | null): AutocompleteItem[] {
  try {
    const parsed: unknown = JSON.parse(value ?? '[]')
    return Array.isArray(parsed) ? parsed.filter((item): item is AutocompleteItem => item && typeof item.value === 'string' && typeof item.label === 'string') : []
  } catch { return [] }
}

export class UmAutocompleteBase extends HTMLElement {
  static observedAttributes = ['variant', 'color', 'size', 'radius', 'label-placement', 'name', 'value', 'default-value', 'selected-keys', 'default-selected-keys', 'disabled-keys', 'input-value', 'default-input-value', 'open', 'placeholder', 'label', 'aria-label', 'description', 'error-message', 'disabled', 'read-only', 'readonly', 'required', 'clearable', 'items', 'empty-content', 'loading', 'loading-content', 'locale', 'filter', 'allows-custom-value', 'menu-trigger', 'virtualized', 'item-height', 'max-listbox-height', 'validation-behavior']
  protected get multiple() { return false }
  private idPrefix = `um-autocomplete-${++nextId}`
  private state: AutocompleteState | undefined
  private controller: AutocompleteController | undefined
  private events: AbortController | undefined
  private initialKeys: string[] = []
  private itemData: readonly AutocompleteItem[] = []
  private customFilter: AutocompleteOptions['filter']
  private itemRenderer: AutocompleteItemRenderer | undefined
  private tagRenderer: AutocompleteTagRenderer | undefined
  private root: HTMLDivElement | undefined
  private input: HTMLInputElement | undefined
  private field: HTMLDivElement | undefined
  private label: HTMLLabelElement | undefined
  private listbox: HTMLDivElement | undefined
  private popup: HTMLDivElement | undefined
  private tags: HTMLDivElement | undefined
  private clear: HTMLSpanElement | undefined
  private selector: HTMLButtonElement | undefined
  private description: HTMLSpanElement | undefined
  private error: HTMLSpanElement | undefined
  private status: HTMLDivElement | undefined
  private announcement: HTMLSpanElement | undefined
  private rowsSignature = ''
  private tagsSignature = ''

  get selectedKeys() { return this.state?.selectedKeys ?? this.readInitialKeys() }
  set selectedKeys(value: readonly string[]) {
    if (this.state) { this.state.setSelectedKeys(value); this.patch() }
    else this.setAttribute('selected-keys', JSON.stringify(value))
  }
  get items() { return [...this.itemData] }
  set items(value: readonly AutocompleteItem[]) { this.itemData = [...value]; if (this.state) this.patch() }
  get filter() { return this.customFilter }
  set filter(value: AutocompleteOptions['filter']) { this.customFilter = value; if (this.state) this.patch() }
  get renderItem(): AutocompleteItemRenderer | undefined { return this.itemRenderer }
  set renderItem(value: AutocompleteItemRenderer | undefined) { this.itemRenderer = value; this.rowsSignature = ''; if (this.state) this.patch() }
  get renderTag(): AutocompleteTagRenderer | undefined { return this.tagRenderer }
  set renderTag(value: AutocompleteTagRenderer | undefined) { this.tagRenderer = value; this.tagsSignature = ''; if (this.state) this.patch() }
  get inputValue() { return this.state?.inputValue ?? this.getAttribute('input-value') ?? '' }
  set inputValue(value: string) { if (this.state) { this.state.setInputValue(value); this.patch() } else this.setAttribute('input-value', value) }
  get open() { return this.state?.isOpen ?? this.hasAttribute('open') }
  set open(value: boolean) { if (this.state) { this.state.setOpen(value); this.patch() } else this.toggleAttribute('open', value) }
  checkValidity() { return this.input?.checkValidity() ?? true }
  reportValidity() { return this.input?.reportValidity() ?? true }
  focus(options?: FocusOptions) { this.input?.focus(options) }

  connectedCallback() {
    if (!this.state) {
      if (this.hasAttribute('items')) this.itemData = items(this.getAttribute('items'))
      this.initialKeys = this.readInitialKeys()
      this.state = new AutocompleteState({ ...this.options(), defaultSelectedKeys: this.initialKeys, defaultOpen: this.hasAttribute('open'), defaultInputValue: this.getAttribute('input-value') ?? this.getAttribute('default-input-value') ?? undefined })
    }
    if (!this.root) this.build()
    this.events?.abort()
    this.events = new AbortController()
    this.controller!.connect(this.events.signal)
    this.patch()
  }
  disconnectedCallback() { this.events?.abort() }
  attributeChangedCallback(name: string, old: string | null, value: string | null) {
    if (old === value || !this.state) return
    if (name === 'items') this.itemData = items(value)
    if (name === 'value') this.state.setSelectedKeys(this.multiple ? strings(value) : value ? [value] : [])
    if (name === 'selected-keys') this.state.setSelectedKeys(strings(value))
    if (name === 'input-value') this.state.setInputValue(value ?? '')
    if (name === 'open') this.state.setOpen(value !== null)
    this.patch()
  }
  private readInitialKeys() {
    if (this.hasAttribute('selected-keys')) return strings(this.getAttribute('selected-keys'))
    const value = this.getAttribute('value') ?? this.getAttribute('default-value')
    if (value !== null) return this.multiple ? strings(value) : value ? [value] : []
    return strings(this.getAttribute('default-selected-keys'))
  }
  private emit(name: string, detail: object) { this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true })) }
  private options(): AutocompleteOptions {
    const defaultValue = this.getAttribute('default-value')
    return {
      items: this.itemData, selectionMode: this.multiple ? 'multiple' : 'single',
      defaultSelectedKeys: this.hasAttribute('default-selected-keys') ? strings(this.getAttribute('default-selected-keys')) : defaultValue !== null ? (this.multiple ? strings(defaultValue) : defaultValue ? [defaultValue] : []) : this.initialKeys,
      defaultInputValue: this.getAttribute('default-input-value') ?? undefined,
      disabledKeys: strings(this.getAttribute('disabled-keys')), disabled: this.hasAttribute('disabled'), readOnly: this.hasAttribute('read-only') || this.hasAttribute('readonly'), required: this.hasAttribute('required'),
      allowsCustomValue: this.hasAttribute('allows-custom-value'), locale: this.getAttribute('locale') ?? undefined,
      filter: this.customFilter ?? (this.getAttribute('filter') === 'false' ? false : undefined), loading: this.hasAttribute('loading'),
      menuTrigger: (this.getAttribute('menu-trigger') ?? undefined) as AutocompleteOptions['menuTrigger'],
      virtualized: this.hasAttribute('virtualized') ? this.getAttribute('virtualized') !== 'false' : undefined,
      itemHeight: this.hasAttribute('item-height') ? Number(this.getAttribute('item-height')) : undefined,
      maxListboxHeight: this.hasAttribute('max-listbox-height') ? Number(this.getAttribute('max-listbox-height')) : undefined,
      name: this.getAttribute('name') ?? undefined, label: this.getAttribute('aria-label') || this.getAttribute('label') || 'Suggestions',
      errorMessage: this.getAttribute('error-message') ?? undefined,
      validationBehavior: (this.getAttribute('validation-behavior') ?? this.closest('um-form')?.getAttribute('validation-behavior') ?? undefined) as ValidationBehavior | undefined,
      onSelectionChange: keys => this.emit('um-selection-change', this.multiple ? { selectedKeys: keys } : { value: keys[0] ?? '', label: this.state!.selectedItems.find(item => item.value === keys[0])?.label ?? this.itemData.find(item => item.value === keys[0])?.label ?? '' }),
      onInputChange: value => this.emit('um-input-change', { value }),
      onOpenChange: open => this.emit('um-open-change', { open }),
    }
  }
  private build() {
    const create = <K extends keyof HTMLElementTagNameMap>(tag: K, className: string) => { const node = document.createElement(tag); node.className = className; return node }
    this.root = create('div', 'autocomplete-wrapper')
    this.label = create('label', 'autocomplete-label')
    this.label.htmlFor = `${this.idPrefix}-input`
    const main = create('div', 'autocomplete-main-wrapper')
    this.field = create('div', 'autocomplete-input-wrapper')
    this.field.style.setProperty('anchor-name', `--${this.idPrefix}`)
    const row = create('div', 'autocomplete-control-row')
    const inner = create('div', 'autocomplete-inner-wrapper')
    const start = create('span', 'autocomplete-start'), end = create('span', 'autocomplete-end')
    const selectorContent: ChildNode[] = [], clearContent: ChildNode[] = []
    for (const child of [...this.childNodes]) {
      if (child instanceof HTMLElement && child.slot === 'selector-icon') selectorContent.push(child)
      else if (child instanceof HTMLElement && child.slot === 'clear-icon') clearContent.push(child)
      else (child instanceof HTMLElement && child.slot === 'start' ? start : end).append(child)
    }
    this.tags = create('div', 'autocomplete-tags')
    this.tags.setAttribute('role', 'group')
    this.input = create('input', 'autocomplete-input')
    this.input.type = 'text'
    this.input.id = `${this.idPrefix}-input`
    this.input.autocomplete = 'off'
    this.input.setAttribute('role', 'combobox')
    this.input.setAttribute('aria-autocomplete', 'list')
    this.input.setAttribute('aria-haspopup', 'listbox')
    this.input.setAttribute('aria-controls', `${this.idPrefix}-listbox`)
    this.clear = create('span', 'autocomplete-clear')
    const clear = create('button', 'autocomplete-clear-btn')
    clear.type = 'button'
    clear.setAttribute('aria-label', this.multiple ? 'Clear selection' : 'Clear input')
    clear.dataset.autocompleteAction = 'clear'
    clear.append(...(clearContent.length ? clearContent : [createXIcon()]))
    this.clear.append(clear)
    this.selector = create('button', 'autocomplete-icon')
    this.selector.type = 'button'
    this.selector.dataset.autocompleteAction = 'toggle'
    this.selector.setAttribute('aria-label', 'Show suggestions')
    this.selector.setAttribute('aria-haspopup', 'listbox')
    this.selector.setAttribute('aria-controls', `${this.idPrefix}-listbox`)
    this.selector.append(...(selectorContent.length ? selectorContent : ['⌄']))
    inner.append(start, this.tags, this.input, end)
    row.append(inner, this.clear, this.selector)
    this.field.append(row)
    this.popup = create('div', 'autocomplete-listbox')
    this.popup.setAttribute('popover', 'auto')
    this.popup.style.setProperty('position-anchor', `--${this.idPrefix}`)
    this.listbox = create('div', 'autocomplete-items')
    this.listbox.id = `${this.idPrefix}-listbox`
    this.listbox.setAttribute('role', 'listbox')
    this.status = create('div', 'autocomplete-empty')
    this.status.setAttribute('aria-hidden', 'true')
    this.popup.append(this.listbox, this.status)
    const helper = create('div', 'autocomplete-helper')
    this.description = create('span', 'autocomplete-description')
    this.description.id = `${this.idPrefix}-description`
    this.error = create('span', 'autocomplete-error')
    this.error.id = `${this.idPrefix}-error`
    this.error.setAttribute('aria-live', 'polite')
    this.announcement = create('span', 'autocomplete-announcement')
    this.announcement.setAttribute('role', 'status')
    const values = create('span', 'autocomplete-values')
    values.hidden = true
    helper.append(this.description, this.error)
    main.append(this.field, this.popup, helper)
    this.root.append(this.label, main, values, this.announcement)
    this.replaceChildren(this.root)
    this.controller = new AutocompleteController(this.state!, { root: this.root, input: this.input, popup: this.popup, listbox: this.listbox, values }, () => this.patch())
  }
  private patch() {
    if (!this.root) return
    const state = this.state!, controller = this.controller!
    state.sync(this.options())
    for (const name of ['variant', 'color', 'size', 'radius']) {
      const value = this.getAttribute(name)
      if (value) this.root.setAttribute(`data-${name}`, value)
      else this.root.removeAttribute(`data-${name}`)
    }
    const flag = (name: string, value: boolean) => { if (value) this.root!.setAttribute(`data-${name}`, 'true'); else this.root!.removeAttribute(`data-${name}`) }
    flag('disabled', !!state.options.disabled); flag('readonly', !!state.options.readOnly); flag('required', !!state.options.required)
    flag('invalid', !!controller.error); flag('has-value', !!state.inputValue || !!state.selectedKeys.length); flag('multiple', state.multiple)
    this.root.dataset.labelPlacement = this.getAttribute('label-placement') || 'outside'
    this.label!.textContent = this.getAttribute('label') ?? ''
    this.label!.hidden = !this.label!.textContent
    const labelParent = this.root.dataset.labelPlacement === 'inside' ? this.field! : this.root
    if (this.label!.parentElement !== labelParent) labelParent.prepend(this.label!)
    if (this.input!.value !== state.inputValue) this.input!.value = state.inputValue
    this.input!.placeholder = this.getAttribute('placeholder') ?? ''
    this.input!.setAttribute('aria-label', state.options.label!)
    this.listbox!.setAttribute('aria-label', state.options.label!)
    this.description!.textContent = this.getAttribute('description') ?? ''
    this.description!.hidden = !this.description!.textContent
    this.error!.textContent = controller.error
    this.error!.hidden = !controller.error
    const described = [this.description!.textContent && this.description!.id, controller.error && this.error!.id].filter(Boolean).join(' ')
    if (described) this.input!.setAttribute('aria-describedby', described); else this.input!.removeAttribute('aria-describedby')
    this.clear!.hidden = !this.hasAttribute('clearable') || !state.editable
    this.selector!.hidden = !!state.options.readOnly
    this.selector!.disabled = !!state.options.disabled
    this.selector!.setAttribute('aria-expanded', String(state.isOpen))
    this.popup!.style.maxHeight = `min(${state.maxListboxHeight}px, 50dvb)`
    this.popup!.style.setProperty('--autocomplete-item-height', `${state.itemHeight}px`)
    this.popup!.toggleAttribute('data-virtualized', state.virtualized)
    const view = state.window(controller.scrollTop)
    const signature = JSON.stringify([view, state.activeKey, state.selectedKeys, state.options.disabledKeys, state.options.disabled, state.options.readOnly])
    if (signature !== this.rowsSignature) {
      this.rowsSignature = signature
      this.listbox!.style.paddingBlockStart = `${view.before}px`
      this.listbox!.style.paddingBlockEnd = `${view.after}px`
      this.listbox!.replaceChildren()
      let group: HTMLElement = this.listbox!, section: string | undefined
      for (const row of view.rows) {
        if (row.section !== section || group === this.listbox && row.section) {
          section = row.section
          group = document.createElement('div')
          if (section) { group.setAttribute('role', 'group'); group.setAttribute('aria-label', section) }
          this.listbox!.append(group)
        }
        const node = document.createElement('div')
        if (row.heading) { node.className = 'autocomplete-section-title'; node.textContent = row.heading; node.setAttribute('aria-hidden', 'true') }
        else {
          const item = row.item!, selected = state.selectedKeys.includes(item.value)
          node.className = 'autocomplete-item'
          node.id = `${this.idPrefix}-option-${encodeURIComponent(item.value)}`
          node.dataset.optionKey = item.value
          node.setAttribute('role', 'option')
          node.setAttribute('aria-label', item.label)
          node.setAttribute('aria-selected', String(selected))
          node.setAttribute('aria-disabled', String(state.isDisabled(item.value)))
          node.setAttribute('aria-posinset', String(row.position))
          node.setAttribute('aria-setsize', String(view.total))
          if (state.isDisabled(item.value)) node.dataset.disabled = 'true'
          if (selected) node.dataset.selected = 'true'
          if (state.activeKey === item.value) node.dataset.active = 'true'
          const content = document.createElement('span')
          content.className = 'autocomplete-item-content'
          if (this.itemRenderer) content.append(this.itemRenderer(item, selected))
          else {
            content.textContent = item.label
            if (item.description) { const desc = document.createElement('span'); desc.className = 'autocomplete-item-description'; desc.textContent = item.description; content.append(desc) }
          }
          node.append(content)
        }
        group.append(node)
      }
    }
    const tagSignature = JSON.stringify([state.multiple, state.selectedItems, state.options.disabledKeys, state.editable])
    if (tagSignature !== this.tagsSignature) {
      this.tagsSignature = tagSignature
      this.tags!.replaceChildren(...(state.multiple ? state.selectedItems.map(item => {
        const tag = document.createElement('span'); tag.className = 'autocomplete-tag'
        const text = document.createElement('span'); text.append(this.tagRenderer?.(item) ?? item.label)
        const remove = document.createElement('button'); remove.type = 'button'; remove.dataset.removeKey = item.value
        remove.setAttribute('aria-label', `Remove ${item.label}`); remove.disabled = !state.editable || state.isDisabled(item.value); remove.append(createXIcon())
        tag.append(text, remove)
        return tag
      }) : []))
    }
    this.tags!.hidden = !state.multiple || !state.selectedKeys.length
    this.tags!.setAttribute('aria-label', `${state.options.label} selected values`)
    const status = state.options.loading ? this.getAttribute('loading-content') || 'Loading suggestions…' : !view.total ? this.getAttribute('empty-content') || 'No results found' : `${view.total} suggestion${view.total === 1 ? '' : 's'} available.`
    this.status!.textContent = status
    this.status!.hidden = !state.options.loading && !!view.total
    this.announcement!.textContent = state.isOpen ? status : ''
    controller.paint()
  }
}
