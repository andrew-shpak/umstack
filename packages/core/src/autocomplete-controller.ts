import { AutocompleteState } from './autocomplete.js'

export interface AutocompleteElements {
  root: HTMLElement
  input: HTMLInputElement
  popup: HTMLElement
  listbox: HTMLElement
  values: HTMLElement
}

/** Browser behavior shared by Web and Remix; renderers retain ownership of their nodes. */
export class AutocompleteController {
  touched = false
  private open = false
  private pendingFocus: string | null | undefined
  private restoringFocus = false
  private hidden = new Map<string, HTMLInputElement>()
  constructor(readonly state: AutocompleteState, readonly elements: AutocompleteElements, private render: () => void) {}
  get scrollTop() { return this.elements.popup.scrollTop }
  get validationBehavior() { return this.state.options.validationBehavior ?? (this.elements.input.form?.noValidate ? 'aria' : 'native') }
  get error() { return this.state.options.errorMessage || (this.touched || this.validationBehavior === 'aria' ? this.state.validationMessage : '') }
  connect(signal: AbortSignal) {
    if (signal.aborted) return
    const { root, input, popup } = this.elements
    const unsubscribe = this.state.subscribe(() => this.syncForm())
    signal.addEventListener('abort', unsubscribe, { once: true })
    const refresh = () => { if (!signal.aborted) this.render() }
    input.addEventListener('focus', () => {
      if (!this.restoringFocus && (this.state.options.menuTrigger ?? 'focus') === 'focus') { this.state.requestOpen(true); refresh() }
    }, { signal })
    input.addEventListener('input', () => { this.state.input(input.value); popup.scrollTop = 0; this.touched = true; refresh() }, { signal })
    root.addEventListener('keydown', event => this.key(event), { signal })
    root.addEventListener('click', event => {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-autocomplete-action], [data-option-key], [data-remove-key]') : null
      if (!target || !root.contains(target) || !this.state.editable) return
      if (target.dataset.optionKey !== undefined) {
        this.state.select(target.dataset.optionKey)
        this.pendingFocus = null
      } else if (target.dataset.removeKey !== undefined) {
        this.remove(target.dataset.removeKey)
      } else if (target.dataset.autocompleteAction === 'clear') {
        this.state.clear()
        this.pendingFocus = null
        this.touched = true
      } else {
        this.state.requestOpen(!this.state.isOpen)
        this.pendingFocus = null
      }
      refresh()
    }, { signal })
    popup.addEventListener('mousedown', event => { if ((event.target as Element).closest('[data-option-key]')) event.preventDefault() }, { signal })
    popup.addEventListener('scroll', () => { if (this.state.virtualized) refresh() }, { signal })
    popup.addEventListener('toggle', event => {
      const next = (event as ToggleEvent).newState === 'open'
      if (next === this.open) return
      this.open = next
      if (next !== this.state.isOpen) { this.state.requestOpen(next); refresh() }
    }, { signal })
    root.addEventListener('focusout', event => {
      if (event.relatedTarget instanceof Node && root.contains(event.relatedTarget)) return
      queueMicrotask(() => {
        if (signal.aborted || root.contains(document.activeElement)) return
        this.touched = true
        this.state.requestOpen(false)
        refresh()
      })
    }, { signal })
    input.addEventListener('invalid', event => {
      event.preventDefault()
      this.touched = true
      this.pendingFocus = null
      refresh()
    }, { signal })
    input.form?.addEventListener('reset', event => setTimeout(() => {
      if (signal.aborted || event.defaultPrevented) return
      this.state.reset()
      this.touched = false
      refresh()
    }, 0), { signal })
    signal.addEventListener('abort', () => { this.open = false; this.state.setOpen(false); this.pendingFocus = undefined }, { once: true })
  }
  private remove(key: string) {
    const before = this.state.selectedKeys
    const index = before.indexOf(key)
    if (this.state.isDisabled(key)) return
    this.state.remove(key)
    this.pendingFocus = before.slice(index + 1).find(value => !this.state.isDisabled(value)) ?? null
  }
  private key(event: KeyboardEvent) {
    const { input, root, popup } = this.elements
    if (event.isComposing || event.keyCode === 229 || !this.state.editable || event.ctrlKey || event.metaKey) return
    const target = event.target as HTMLElement
    const removeKey = target.dataset.removeKey
    const rtl = getComputedStyle(root).direction === 'rtl'
    if (removeKey !== undefined) {
      if (event.key === 'Backspace' || event.key === 'Delete') { event.preventDefault(); this.remove(removeKey); this.render() }
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        const keys = this.state.selectedKeys.filter(key => !this.state.isDisabled(key))
        const direction = (event.key === 'ArrowLeft') !== rtl ? -1 : 1
        this.pendingFocus = keys[keys.indexOf(removeKey) + direction] ?? null
        event.preventDefault()
        this.paint()
      }
      return
    }
    if (target !== input) return
    if (this.state.multiple && !input.value && (event.key === 'Backspace' || event.key === (rtl ? 'ArrowRight' : 'ArrowLeft'))) {
      const last = this.state.selectedKeys.filter(key => !this.state.isDisabled(key)).at(-1)
      if (last !== undefined) {
        event.preventDefault()
        if (event.key === 'Backspace') { this.state.remove(last); this.pendingFocus = null }
        else this.pendingFocus = last
        this.render()
      }
      return
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || this.state.isOpen && (event.key === 'Home' || event.key === 'End')) {
      event.preventDefault()
      this.state.navigate(event.key === 'Home' ? 'first' : event.key === 'End' ? 'last' : event.key === 'ArrowDown' ? 1 : -1)
      if (this.state.virtualized) {
        const row = this.state.rows.findIndex(row => row.item?.value === this.state.activeKey)
        const style = getComputedStyle(popup)
        const paddingStart = parseFloat(style.paddingTop) || 0
        const paddingEnd = parseFloat(style.paddingBottom) || 0
        const height = popup.clientHeight || this.state.maxListboxHeight
        const top = row * this.state.itemHeight + paddingStart
        if (top < popup.scrollTop + paddingStart) popup.scrollTop = top - paddingStart
        else if (top + this.state.itemHeight > popup.scrollTop + height - paddingEnd) popup.scrollTop = top + this.state.itemHeight + paddingEnd - height
      }
    } else if (event.key === 'Enter' && this.state.isOpen && this.state.activeKey !== undefined) {
      event.preventDefault()
      this.state.select(this.state.activeKey)
    } else if (event.key === 'Escape' && this.state.isOpen) {
      event.preventDefault(); event.stopPropagation(); this.state.requestOpen(false)
    } else if (event.key === 'Tab') this.state.requestOpen(false)
    else return
    this.render()
  }
  paint() {
    const { input, popup, listbox, root } = this.elements
    const options = this.state.options
    this.syncForm()
    input.setAttribute('aria-expanded', String(this.state.isOpen))
    input.setAttribute('aria-required', String(!!options.required))
    input.setAttribute('aria-invalid', String(!!this.error))
    listbox.setAttribute('aria-busy', String(!!options.loading))
    if (this.state.multiple) listbox.setAttribute('aria-multiselectable', 'true')
    else listbox.removeAttribute('aria-multiselectable')
    const active = [...listbox.querySelectorAll<HTMLElement>('[data-option-key]')].find(node => node.dataset.optionKey === this.state.activeKey)
    if (this.state.isOpen && active) input.setAttribute('aria-activedescendant', active.id)
    else input.removeAttribute('aria-activedescendant')
    if (active && this.state.isOpen && !this.state.virtualized) active.scrollIntoView?.({ block: 'nearest' })
    if (root.isConnected && this.open !== this.state.isOpen) {
      this.open = this.state.isOpen
      if (this.open) popup.showPopover()
      else popup.hidePopover()
    }
    if (this.pendingFocus !== undefined) {
      const key = this.pendingFocus
      this.pendingFocus = undefined
      const target = key === null ? input : [...root.querySelectorAll<HTMLButtonElement>('[data-remove-key]')].find(button => button.dataset.removeKey === key) ?? input
      // Focusing after selection must not reopen a popup just closed by that selection.
      if (document.activeElement !== target) {
        this.restoringFocus = true
        try { target.focus() } finally { this.restoringFocus = false }
      }
    }
  }
  private syncForm() {
    const { input, values } = this.elements
    const options = this.state.options
    input.disabled = !!options.disabled
    input.readOnly = !!options.readOnly
    if (input.value !== this.state.inputValue) input.value = this.state.inputValue
    input.required = !!options.required && !this.state.formValues.length && this.validationBehavior === 'native'
    input.setCustomValidity(this.validationBehavior === 'native' ? this.state.validationMessage : '')
    const keys = new Set(this.state.formValues)
    for (const [key, node] of this.hidden) if (!keys.has(key)) { node.remove(); this.hidden.delete(key) }
    let index = 0
    for (const key of keys) {
      let node = this.hidden.get(key)
      if (!node) { node = document.createElement('input'); node.type = 'hidden'; this.hidden.set(key, node); values.append(node) }
      node.name = options.name ?? ''
      node.value = key
      node.disabled = !!options.disabled
      if (values.children[index] !== node) values.insertBefore(node, values.children[index] ?? null)
      index++
    }
  }
}
