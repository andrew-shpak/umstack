import '@umstack/core/css/autocomplete'
import { createXIcon } from '../icons.js'

let autocompleteCounter = 0

function createChevronIcon(): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 16 16')
  svg.setAttribute('fill', 'currentColor')
  svg.setAttribute('width', '1em')
  svg.setAttribute('height', '1em')
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  path.setAttribute('d', 'M4.22 6.22a.75.75 0 0 1 1.06 0L8 8.94l2.72-2.72a.75.75 0 1 1 1.06 1.06l-3.25 3.25a.75.75 0 0 1-1.06 0L4.22 7.28a.75.75 0 0 1 0-1.06Z')
  svg.appendChild(path)
  return svg
}

export class UmAutocomplete extends HTMLElement {
  static observedAttributes = [
    'variant', 'color', 'size', 'radius', 'label-placement',
    'name', 'value', 'placeholder', 'label', 'description',
    'error-message', 'disabled', 'read-only', 'required', 'clearable',
    'items', 'empty-content',
  ]

  private _inputEl: HTMLInputElement | null = null
  private _listboxEl: HTMLElement | null = null
  private _wrapperEl: HTMLElement | null = null
  private _isOpen = false
  private _activeIndex = -1
  private _inputValue = ''
  private _selectedValue = ''
  private _id: string
  private _parsedItems: { value: string; label: string; description?: string; disabled?: boolean }[] = []
  private _filteredItems: { value: string; label: string; description?: string; disabled?: boolean }[] = []

  constructor() {
    super()
    this._id = `um-autocomplete-${autocompleteCounter++}`
  }

  connectedCallback() {
    this._parseItems()
    this._render()
  }

  attributeChangedCallback(name: string, _oldValue: string | null, newValue: string | null) {
    if (!this.isConnected) return

    if (name === 'value') {
      this._inputValue = newValue ?? ''
      const match = this._parsedItems.find((i) => i.value === this._inputValue)
      if (match) {
        this._selectedValue = match.value
        this._inputValue = match.label
      }
      this._render()
      return
    }

    if (name === 'items') {
      this._parseItems()
    }

    this._render()
  }

  private _parseItems() {
    const raw = this.getAttribute('items')
    if (!raw) {
      this._parsedItems = []
      return
    }
    try {
      this._parsedItems = JSON.parse(raw)
    } catch {
      this._parsedItems = []
    }
    this._filterItems(this._inputValue)
  }

  private _filterItems(query: string) {
    const lower = query.toLowerCase()
    this._filteredItems = this._parsedItems.filter(
      (item) => !query || item.label.toLowerCase().includes(lower),
    )
  }

  private _open() {
    if (this._isOpen) return
    this._isOpen = true
    this._activeIndex = -1

    if (this._listboxEl) {
      try { this._listboxEl.showPopover() } catch {}
    }
    if (this._inputEl) {
      this._inputEl.setAttribute('aria-expanded', 'true')
    }

    this._updateListbox()
  }

  private _close() {
    if (!this._isOpen) return
    this._isOpen = false
    this._activeIndex = -1

    if (this._listboxEl) {
      try { this._listboxEl.hidePopover() } catch {}
    }
    if (this._inputEl) {
      this._inputEl.setAttribute('aria-expanded', 'false')
      this._inputEl.removeAttribute('aria-activedescendant')
    }

    this._updateListbox()
  }

  private _selectItem(index: number) {
    const item = this._filteredItems[index]
    if (!item || item.disabled) return

    this._selectedValue = item.value
    this._inputValue = item.label

    if (this._inputEl) {
      this._inputEl.value = item.label
    }

    this._updateHasValue()
    this._close()

    this.dispatchEvent(new CustomEvent('um-selection-change', {
      detail: { value: item.value, label: item.label },
      bubbles: true,
      composed: true,
    }))

    this.dispatchEvent(new CustomEvent('um-input-change', {
      detail: { value: item.label },
      bubbles: true,
      composed: true,
    }))
  }

  private _clearInput() {
    this._inputValue = ''
    this._selectedValue = ''

    if (this._inputEl) {
      this._inputEl.value = ''
      this._inputEl.focus()
    }

    this._filterItems('')
    this._updateHasValue()
    this._updateListbox()

    this.dispatchEvent(new CustomEvent('um-input-change', {
      detail: { value: '' },
      bubbles: true,
      composed: true,
    }))
  }

  private _updateHasValue() {
    if (!this._wrapperEl) return
    if (this._inputValue) {
      this._wrapperEl.dataset.hasValue = 'true'
    } else {
      delete this._wrapperEl.dataset.hasValue
    }
  }

  private _updateListbox() {
    if (!this._listboxEl) return
    const items = this._listboxEl.querySelectorAll('.autocomplete-item')
    items.forEach((el, i) => {
      const htmlEl = el as HTMLElement
      if (i === this._activeIndex) {
        htmlEl.dataset.active = 'true'
      } else {
        delete htmlEl.dataset.active
      }
      if (htmlEl.dataset.value === this._selectedValue) {
        htmlEl.dataset.selected = 'true'
        htmlEl.setAttribute('aria-selected', 'true')
      } else {
        delete htmlEl.dataset.selected
        htmlEl.removeAttribute('aria-selected')
      }
    })

    // Update aria-activedescendant
    if (this._inputEl && this._activeIndex >= 0 && items[this._activeIndex]) {
      this._inputEl.setAttribute('aria-activedescendant', (items[this._activeIndex] as HTMLElement).id)
    } else if (this._inputEl) {
      this._inputEl.removeAttribute('aria-activedescendant')
    }
  }

  private _rebuildListboxContent() {
    if (!this._listboxEl) return
    const emptyContent = this.getAttribute('empty-content') || 'No results found'
    const listboxId = `${this._id}-listbox`

    // Clear children safely
    while (this._listboxEl.firstChild) {
      this._listboxEl.removeChild(this._listboxEl.firstChild)
    }

    if (this._filteredItems.length === 0) {
      const emptyEl = document.createElement('div')
      emptyEl.className = 'autocomplete-empty'
      emptyEl.textContent = emptyContent
      this._listboxEl.appendChild(emptyEl)
      return
    }

    const itemsContainer = document.createElement('div')
    itemsContainer.className = 'autocomplete-items'

    for (let i = 0; i < this._filteredItems.length; i++) {
      const item = this._filteredItems[i]
      const itemEl = document.createElement('div')
      itemEl.className = 'autocomplete-item'
      itemEl.setAttribute('role', 'option')
      itemEl.id = `${listboxId}-option-${i}`
      itemEl.dataset.value = item.value
      if (item.disabled) itemEl.dataset.disabled = 'true'
      if (this._selectedValue === item.value) {
        itemEl.dataset.selected = 'true'
        itemEl.setAttribute('aria-selected', 'true')
      }

      const contentEl = document.createElement('span')
      contentEl.className = 'autocomplete-item-content'
      contentEl.textContent = item.label

      if (item.description) {
        const descEl = document.createElement('span')
        descEl.className = 'autocomplete-item-description'
        descEl.textContent = item.description
        contentEl.appendChild(descEl)
      }

      itemEl.appendChild(contentEl)

      itemEl.addEventListener('mousedown', (e) => {
        e.preventDefault()
        this._selectItem(i)
      })

      itemsContainer.appendChild(itemEl)
    }

    this._listboxEl.appendChild(itemsContainer)
  }

  private _render() {
    const variant = this.getAttribute('variant')
    const color = this.getAttribute('color')
    const size = this.getAttribute('size')
    const radius = this.getAttribute('radius')
    const labelPlacement = this.getAttribute('label-placement') || 'outside'
    const name = this.getAttribute('name')
    const value = this.getAttribute('value') || ''
    const placeholder = this.getAttribute('placeholder') || ''
    const label = this.getAttribute('label')
    const description = this.getAttribute('description')
    const errorMessage = this.getAttribute('error-message')
    const isDisabled = this.hasAttribute('disabled')
    const isReadOnly = this.hasAttribute('read-only')
    const isRequired = this.hasAttribute('required')
    const clearableAttr = this.getAttribute('clearable')
    const isClearable = clearableAttr === '' || clearableAttr === 'true'
    const isInvalid = errorMessage != null && errorMessage !== ''

    // Initialize value from attribute
    if (value && !this._inputValue) {
      const match = this._parsedItems.find((i) => i.value === value)
      if (match) {
        this._selectedValue = match.value
        this._inputValue = match.label
      } else {
        this._inputValue = value
      }
    }

    this._filterItems(this._inputValue)

    const listboxId = `${this._id}-listbox`
    const anchorName = `--autocomplete-anchor-${this._id}`

    // Wrapper
    const wrapper = document.createElement('div')
    wrapper.className = 'autocomplete-wrapper'
    if (variant) wrapper.dataset.variant = variant
    if (color) wrapper.dataset.color = color
    if (size) wrapper.dataset.size = size
    if (radius) wrapper.dataset.radius = radius
    wrapper.dataset.labelPlacement = labelPlacement
    if (isDisabled) wrapper.dataset.disabled = 'true'
    if (isReadOnly) wrapper.dataset.readonly = 'true'
    if (isRequired) wrapper.dataset.required = 'true'
    if (isInvalid) wrapper.dataset.invalid = 'true'
    if (this._inputValue) wrapper.dataset.hasValue = 'true'
    this._wrapperEl = wrapper

    // Label
    let labelEl: HTMLLabelElement | null = null
    if (label) {
      labelEl = document.createElement('label')
      labelEl.className = 'autocomplete-label'
      labelEl.textContent = label
    }

    const isInside = labelPlacement === 'inside'
    if (labelEl && !isInside) {
      wrapper.appendChild(labelEl)
    }

    // Main wrapper
    const mainWrapper = document.createElement('div')
    mainWrapper.className = 'autocomplete-main-wrapper'

    // Input wrapper
    const inputWrapper = document.createElement('div')
    inputWrapper.className = 'autocomplete-input-wrapper'
    inputWrapper.style.cssText = `anchor-name: ${anchorName}`

    if (labelEl && isInside) {
      inputWrapper.appendChild(labelEl)
    }

    // Control row
    const controlRow = document.createElement('div')
    controlRow.className = 'autocomplete-control-row'

    // Inner wrapper
    const innerWrapper = document.createElement('div')
    innerWrapper.className = 'autocomplete-inner-wrapper'

    // Input
    const input = document.createElement('input')
    input.className = 'autocomplete-input'
    input.type = 'text'
    if (name) input.name = name
    input.value = this._inputValue
    input.placeholder = placeholder
    input.disabled = isDisabled
    input.readOnly = isReadOnly
    if (isRequired) input.required = true
    input.setAttribute('role', 'combobox')
    input.setAttribute('aria-autocomplete', 'list')
    input.setAttribute('aria-expanded', 'false')
    input.setAttribute('aria-haspopup', 'listbox')
    input.setAttribute('aria-controls', listboxId)
    if (isInvalid) input.setAttribute('aria-invalid', 'true')
    input.autocomplete = 'off'
    this._inputEl = input

    innerWrapper.appendChild(input)
    controlRow.appendChild(innerWrapper)

    // Clear button
    if (isClearable && !isDisabled && !isReadOnly) {
      const clearWrapper = document.createElement('span')
      clearWrapper.className = 'autocomplete-clear'

      const clearBtn = document.createElement('button')
      clearBtn.type = 'button'
      clearBtn.className = 'autocomplete-clear-btn'
      clearBtn.setAttribute('aria-label', 'Clear input')
      clearBtn.tabIndex = -1
      clearBtn.appendChild(createXIcon())

      clearBtn.addEventListener('mousedown', (e) => {
        e.preventDefault()
        e.stopPropagation()
      })

      clearBtn.addEventListener('click', (e) => {
        e.stopPropagation()
        this._clearInput()
      })

      clearWrapper.appendChild(clearBtn)
      controlRow.appendChild(clearWrapper)
    }

    // Chevron icon
    if (!isReadOnly) {
      const icon = document.createElement('span')
      icon.className = 'autocomplete-icon'
      icon.setAttribute('aria-hidden', 'true')
      icon.appendChild(createChevronIcon())

      icon.addEventListener('mousedown', (e) => {
        e.preventDefault()
        if (isDisabled || isReadOnly) return
        if (this._isOpen) this._close()
        else {
          this._filterItems(this._inputValue)
          this._rebuildListboxContent()
          this._open()
        }
        this._inputEl?.focus()
      })

      controlRow.appendChild(icon)
    }

    inputWrapper.appendChild(controlRow)
    mainWrapper.appendChild(inputWrapper)

    // Listbox
    const listbox = document.createElement('div')
    listbox.id = listboxId
    listbox.className = 'autocomplete-listbox'
    listbox.setAttribute('popover', 'manual')
    listbox.setAttribute('role', 'listbox')
    listbox.style.cssText = `position-anchor: ${anchorName}`
    this._listboxEl = listbox

    // Build initial listbox content
    this._rebuildListboxContent()

    mainWrapper.appendChild(listbox)

    // Helper text
    if (errorMessage || description) {
      const helper = document.createElement('div')
      helper.className = 'autocomplete-helper'

      if (errorMessage) {
        const errorEl = document.createElement('span')
        errorEl.className = 'autocomplete-error'
        errorEl.textContent = errorMessage
        helper.appendChild(errorEl)
      } else if (description) {
        const descEl = document.createElement('span')
        descEl.className = 'autocomplete-description'
        descEl.textContent = description
        helper.appendChild(descEl)
      }

      mainWrapper.appendChild(helper)
    }

    wrapper.appendChild(mainWrapper)

    // Event handlers
    input.addEventListener('focus', () => {
      if (isDisabled || isReadOnly) return
      this._filterItems(input.value)
      this._rebuildListboxContent()
      this._open()
    })

    input.addEventListener('input', () => {
      this._inputValue = input.value
      this._selectedValue = ''
      this._filterItems(input.value)
      this._updateHasValue()
      this._rebuildListboxContent()
      if (!this._isOpen) this._open()

      this.dispatchEvent(new CustomEvent('um-input-change', {
        detail: { value: input.value },
        bubbles: true,
        composed: true,
      }))
    })

    input.addEventListener('keydown', (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault()
          if (!this._isOpen) {
            this._filterItems(this._inputValue)
            this._rebuildListboxContent()
            this._open()
            return
          }
          if (this._filteredItems.length === 0) return
          this._activeIndex = Math.min(this._activeIndex + 1, this._filteredItems.length - 1)
          this._updateListbox()
          this._scrollActiveIntoView()
          break
        case 'ArrowUp':
          e.preventDefault()
          if (!this._isOpen || this._filteredItems.length === 0) return
          this._activeIndex = Math.max(this._activeIndex - 1, 0)
          this._updateListbox()
          this._scrollActiveIntoView()
          break
        case 'Enter':
          if (this._activeIndex >= 0 && this._filteredItems[this._activeIndex]) {
            e.preventDefault()
            this._selectItem(this._activeIndex)
          }
          break
        case 'Escape':
          if (this._isOpen) {
            e.preventDefault()
            this._close()
          }
          break
      }
    })

    // Close on focusout
    wrapper.addEventListener('focusout', () => {
      requestAnimationFrame(() => {
        if (wrapper && !wrapper.contains(document.activeElement)) {
          this._close()
        }
      })
    })

    this.replaceChildren(wrapper)
  }

  private _scrollActiveIntoView() {
    if (!this._listboxEl || this._activeIndex < 0) return
    const items = this._listboxEl.querySelectorAll('.autocomplete-item')
    if (items[this._activeIndex]) {
      (items[this._activeIndex] as HTMLElement).scrollIntoView?.({ block: 'nearest' })
    }
  }
}
