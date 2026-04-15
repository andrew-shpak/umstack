import '@umstack/core/css/select'
import { createXIcon } from '../icons.js'

let selectCounter = 0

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

export class UmSelect extends HTMLElement {
  static observedAttributes = [
    'variant', 'color', 'size', 'radius', 'label-placement',
    'name', 'value', 'placeholder', 'label', 'description',
    'error-message', 'disabled', 'required', 'clearable', 'options',
  ]

  private _fieldEl: HTMLElement | null = null
  private _listboxEl: HTMLElement | null = null
  private _wrapperEl: HTMLElement | null = null
  private _hiddenInput: HTMLInputElement | null = null
  private _isOpen = false
  private _activeIndex = -1
  private _selectedValue = ''
  private _selectedLabel = ''
  private _id: string
  private _parsedOptions: { value: string; label: string; disabled?: boolean }[] = []

  constructor() {
    super()
    this._id = `um-select-${selectCounter++}`
  }

  connectedCallback() {
    this._parseOptions()
    this._render()
  }

  attributeChangedCallback(name: string, _oldValue: string | null, newValue: string | null) {
    if (!this.isConnected) return

    if (name === 'value') {
      this._selectedValue = newValue ?? ''
      const match = this._parsedOptions.find((o) => o.value === this._selectedValue)
      this._selectedLabel = match?.label ?? ''
      this._updateDisplay()
      return
    }

    if (name === 'options') {
      this._parseOptions()
    }

    this._render()
  }

  private _parseOptions() {
    const raw = this.getAttribute('options')
    if (!raw) {
      this._parsedOptions = []
      return
    }
    try {
      this._parsedOptions = JSON.parse(raw)
    } catch {
      this._parsedOptions = []
    }
  }

  private _updateDisplay() {
    if (!this._wrapperEl) return
    const valueEl = this._wrapperEl.querySelector('.select-value') as HTMLElement
    if (!valueEl) return

    if (this._selectedValue && this._selectedLabel) {
      valueEl.textContent = this._selectedLabel
      valueEl.classList.remove('select-placeholder')
      this._wrapperEl.dataset.hasValue = 'true'
    } else {
      const placeholder = this.getAttribute('placeholder') || ''
      valueEl.textContent = placeholder
      valueEl.classList.add('select-placeholder')
      delete this._wrapperEl.dataset.hasValue
    }
  }

  private _open() {
    if (this._isOpen) return
    this._isOpen = true
    this._activeIndex = this._parsedOptions.findIndex((o) => o.value === this._selectedValue)

    if (this._listboxEl) {
      try { this._listboxEl.showPopover() } catch {}
    }
    if (this._fieldEl) {
      this._fieldEl.setAttribute('aria-expanded', 'true')
      this._fieldEl.dataset.open = 'true'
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
    if (this._fieldEl) {
      this._fieldEl.setAttribute('aria-expanded', 'false')
      delete this._fieldEl.dataset.open
    }

    this._updateListbox()
  }

  private _selectOption(index: number) {
    const option = this._parsedOptions[index]
    if (!option || option.disabled) return

    this._selectedValue = option.value
    this._selectedLabel = option.label

    if (this._hiddenInput) {
      this._hiddenInput.value = option.value
    }

    this._updateDisplay()
    this._close()

    this.dispatchEvent(new CustomEvent('um-selection-change', {
      detail: { value: option.value, label: option.label },
      bubbles: true,
      composed: true,
    }))
  }

  private _clearSelection() {
    this._selectedValue = ''
    this._selectedLabel = ''

    if (this._hiddenInput) {
      this._hiddenInput.value = ''
    }

    this._updateDisplay()

    this.dispatchEvent(new CustomEvent('um-selection-change', {
      detail: { value: '', label: '' },
      bubbles: true,
      composed: true,
    }))

    this._fieldEl?.focus()
  }

  private _updateListbox() {
    if (!this._listboxEl) return
    const items = this._listboxEl.querySelectorAll('.select-option')
    items.forEach((item, i) => {
      const el = item as HTMLElement
      if (i === this._activeIndex) {
        el.dataset.active = 'true'
      } else {
        delete el.dataset.active
      }
      if (el.dataset.value === this._selectedValue) {
        el.dataset.selected = 'true'
        el.setAttribute('aria-selected', 'true')
      } else {
        delete el.dataset.selected
        el.removeAttribute('aria-selected')
      }
    })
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
    const isRequired = this.hasAttribute('required')
    const clearableAttr = this.getAttribute('clearable')
    const isClearable = clearableAttr === '' || clearableAttr === 'true'
    const isInvalid = errorMessage != null && errorMessage !== ''

    // Initialize selected value from attribute
    if (value && !this._selectedValue) {
      this._selectedValue = value
      const match = this._parsedOptions.find((o) => o.value === value)
      this._selectedLabel = match?.label ?? ''
    }

    const listboxId = `${this._id}-listbox`
    const anchorName = `--select-anchor-${this._id}`

    // Wrapper
    const wrapper = document.createElement('div')
    wrapper.className = 'select-wrapper'
    if (variant) wrapper.dataset.variant = variant
    if (color) wrapper.dataset.color = color
    if (size) wrapper.dataset.size = size
    if (radius) wrapper.dataset.radius = radius
    wrapper.dataset.labelPlacement = labelPlacement
    if (isDisabled) wrapper.dataset.disabled = 'true'
    if (isRequired) wrapper.dataset.required = 'true'
    if (isInvalid) wrapper.dataset.invalid = 'true'
    if (this._selectedValue) wrapper.dataset.hasValue = 'true'
    this._wrapperEl = wrapper

    // Label
    let labelEl: HTMLLabelElement | null = null
    if (label) {
      labelEl = document.createElement('label')
      labelEl.className = 'select-label'
      labelEl.textContent = label
    }

    // Outside label
    const isInside = labelPlacement === 'inside'
    if (labelEl && !isInside) {
      wrapper.appendChild(labelEl)
    }

    // Main wrapper
    const mainWrapper = document.createElement('div')
    mainWrapper.className = 'select-main-wrapper'

    // Hidden input
    const hiddenInput = document.createElement('input')
    hiddenInput.type = 'hidden'
    if (name) hiddenInput.name = name
    hiddenInput.value = this._selectedValue
    this._hiddenInput = hiddenInput
    mainWrapper.appendChild(hiddenInput)

    // Field wrapper (combobox trigger)
    const fieldWrapper = document.createElement('div')
    fieldWrapper.className = 'select-field-wrapper'
    fieldWrapper.style.cssText = `anchor-name: ${anchorName}`
    fieldWrapper.setAttribute('role', 'combobox')
    fieldWrapper.tabIndex = isDisabled ? -1 : 0
    fieldWrapper.setAttribute('aria-expanded', 'false')
    fieldWrapper.setAttribute('aria-haspopup', 'listbox')
    fieldWrapper.setAttribute('aria-controls', listboxId)
    if (isInvalid) fieldWrapper.setAttribute('aria-invalid', 'true')
    if (isDisabled) fieldWrapper.setAttribute('aria-disabled', 'true')
    this._fieldEl = fieldWrapper

    // Inside label
    if (labelEl && isInside) {
      fieldWrapper.appendChild(labelEl)
    }

    // Control row
    const controlRow = document.createElement('div')
    controlRow.className = 'select-control-row'

    // Value display
    const valueDisplay = document.createElement('span')
    if (this._selectedLabel) {
      valueDisplay.className = 'select-value'
      valueDisplay.textContent = this._selectedLabel
    } else {
      valueDisplay.className = 'select-value select-placeholder'
      valueDisplay.textContent = placeholder
    }
    controlRow.appendChild(valueDisplay)

    // Clear button
    if (isClearable && !isDisabled) {
      const clearWrapper = document.createElement('span')
      clearWrapper.className = 'select-clear'

      const clearBtn = document.createElement('button')
      clearBtn.type = 'button'
      clearBtn.className = 'select-clear-btn'
      clearBtn.setAttribute('aria-label', 'Clear selection')
      clearBtn.tabIndex = -1
      clearBtn.appendChild(createXIcon())

      clearBtn.addEventListener('mousedown', (e) => {
        e.preventDefault()
        e.stopPropagation()
      })

      clearBtn.addEventListener('click', (e) => {
        e.stopPropagation()
        this._clearSelection()
      })

      clearWrapper.appendChild(clearBtn)
      controlRow.appendChild(clearWrapper)
    }

    // Chevron icon
    const icon = document.createElement('span')
    icon.className = 'select-icon'
    icon.setAttribute('aria-hidden', 'true')
    icon.appendChild(createChevronIcon())
    controlRow.appendChild(icon)

    fieldWrapper.appendChild(controlRow)
    mainWrapper.appendChild(fieldWrapper)

    // Listbox
    const listbox = document.createElement('div')
    listbox.id = listboxId
    listbox.className = 'select-listbox'
    listbox.setAttribute('popover', 'manual')
    listbox.setAttribute('role', 'listbox')
    listbox.style.cssText = `position-anchor: ${anchorName}`
    this._listboxEl = listbox

    for (let i = 0; i < this._parsedOptions.length; i++) {
      const option = this._parsedOptions[i]
      const optionEl = document.createElement('div')
      optionEl.className = 'select-option'
      optionEl.setAttribute('role', 'option')
      optionEl.id = `${listboxId}-option-${i}`
      optionEl.dataset.value = option.value
      if (option.disabled) optionEl.dataset.disabled = 'true'
      if (this._selectedValue === option.value) {
        optionEl.dataset.selected = 'true'
        optionEl.setAttribute('aria-selected', 'true')
      }
      optionEl.textContent = option.label

      optionEl.addEventListener('mousedown', (e) => {
        e.preventDefault()
        this._selectOption(i)
      })

      listbox.appendChild(optionEl)
    }

    mainWrapper.appendChild(listbox)

    // Helper text
    if (errorMessage || description) {
      const helper = document.createElement('div')
      helper.className = 'select-helper'

      if (errorMessage) {
        const errorEl = document.createElement('span')
        errorEl.className = 'select-error'
        errorEl.textContent = errorMessage
        helper.appendChild(errorEl)
      } else if (description) {
        const descEl = document.createElement('span')
        descEl.className = 'select-description'
        descEl.textContent = description
        helper.appendChild(descEl)
      }

      mainWrapper.appendChild(helper)
    }

    wrapper.appendChild(mainWrapper)

    // Event handlers
    fieldWrapper.addEventListener('click', () => {
      if (isDisabled) return
      if (this._isOpen) this._close()
      else this._open()
    })

    fieldWrapper.addEventListener('keydown', (e: KeyboardEvent) => {
      if (isDisabled) return
      switch (e.key) {
        case 'Enter':
        case ' ':
          e.preventDefault()
          if (this._isOpen && this._activeIndex >= 0) {
            this._selectOption(this._activeIndex)
          } else {
            if (this._isOpen) this._close()
            else this._open()
          }
          break
        case 'ArrowDown':
          e.preventDefault()
          if (!this._isOpen) {
            this._open()
            return
          }
          for (let i = this._activeIndex + 1; i < this._parsedOptions.length; i++) {
            if (!this._parsedOptions[i].disabled) {
              this._activeIndex = i
              this._updateListbox()
              return
            }
          }
          break
        case 'ArrowUp':
          e.preventDefault()
          if (!this._isOpen) {
            this._open()
            return
          }
          for (let i = this._activeIndex - 1; i >= 0; i--) {
            if (!this._parsedOptions[i].disabled) {
              this._activeIndex = i
              this._updateListbox()
              return
            }
          }
          break
        case 'Escape':
          if (this._isOpen) {
            e.preventDefault()
            this._close()
          }
          break
        case 'Home':
          if (this._isOpen) {
            e.preventDefault()
            for (let i = 0; i < this._parsedOptions.length; i++) {
              if (!this._parsedOptions[i].disabled) {
                this._activeIndex = i
                this._updateListbox()
                return
              }
            }
          }
          break
        case 'End':
          if (this._isOpen) {
            e.preventDefault()
            for (let i = this._parsedOptions.length - 1; i >= 0; i--) {
              if (!this._parsedOptions[i].disabled) {
                this._activeIndex = i
                this._updateListbox()
                return
              }
            }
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
}
