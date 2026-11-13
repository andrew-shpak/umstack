import { accessibilityAttributes, syncAriaAttributes } from '@umstack/core'
import '@umstack/core/css/input'
import { createXIcon } from '../icons.js'

export class UmInput extends HTMLElement {
  static observedAttributes = [...accessibilityAttributes,
    'variant', 'color', 'size', 'radius', 'label-placement', 'validation-state',
    'type', 'name', 'value', 'placeholder', 'label', 'description',
    'error-message', 'disabled', 'readonly', 'required', 'clearable',
    'autocomplete', 'minlength', 'maxlength', 'min', 'max', 'step', 'pattern',
  ]

  private static _counter = 0

  private _input: HTMLInputElement | null = null
  private readonly _baseId = `um-input-${UmInput._counter++}`
  private _controller: AbortController | undefined
  private _initialValue: string | undefined

  connectedCallback() {
    this._render()
    syncAriaAttributes(this, this.querySelector('input.input'))
  }

  disconnectedCallback() {
    this._controller?.abort()
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null) {
    if (!this.isConnected || oldValue === newValue) return

    // Optimize: for value changes, just sync the inner input
    if (name === 'value') this._initialValue = newValue ?? ''
    if (name === 'value' && this._input) {
      this._input.defaultValue = this._initialValue!
      this._input.value = newValue ?? ''
      return
    }

    this._render()
    syncAriaAttributes(this, this.querySelector('input.input'))
  }

  private _render() {
    const focused = this._input === document.activeElement
    const selectionStart = this._input?.selectionStart
    const selectionEnd = this._input?.selectionEnd
    this._controller?.abort()
    this._controller = new AbortController()
    const { signal } = this._controller
    this._initialValue ??= this.getAttribute('value') ?? ''
    const variant = this.getAttribute('variant')
    const color = this.getAttribute('color')
    const size = this.getAttribute('size')
    const radius = this.getAttribute('radius')
    const labelPlacement = this.getAttribute('label-placement') || 'outside'
    const validationState = this.getAttribute('error-message') ? 'invalid' : this.getAttribute('validation-state')
    const type = this.getAttribute('type') || 'text'
    const name = this.getAttribute('name')
    const value = this._input?.value ?? this.getAttribute('value') ?? ''
    const placeholder = this.getAttribute('placeholder') || ' '
    const label = this.getAttribute('label')
    const description = this.getAttribute('description')
    const errorMessage = this.getAttribute('error-message')
    const isDisabled = this.hasAttribute('disabled')
    const isReadonly = this.hasAttribute('readonly')
    const isRequired = this.hasAttribute('required')
    const clearableAttr = this.getAttribute('clearable')
    const isClearable = clearableAttr !== 'false'
    const autocomplete = this.getAttribute('autocomplete')
    const minlength = this.getAttribute('minlength')
    const maxlength = this.getAttribute('maxlength')
    const min = this.getAttribute('min')
    const max = this.getAttribute('max')
    const step = this.getAttribute('step')
    const pattern = this.getAttribute('pattern')

    const isInvalid = validationState === 'invalid'

    // Generate unique IDs
    const baseId = this.id || this._baseId
    const inputId = `${baseId}-field`
    const helperId = `${baseId}-helper`

    // Wrapper
    const wrapper = document.createElement('div')
    wrapper.className = 'input-wrapper'

    if (variant) wrapper.dataset.variant = variant
    if (color) wrapper.dataset.color = color
    if (size) wrapper.dataset.size = size
    if (radius) wrapper.dataset.radius = radius
    wrapper.dataset.labelPlacement = labelPlacement
    if (validationState) wrapper.dataset.validationState = validationState
    if (isDisabled) wrapper.dataset.disabled = 'true'
    if (isRequired) wrapper.dataset.required = 'true'
    if (isInvalid) wrapper.dataset.invalid = 'true'

    // Label element
    let labelEl: HTMLLabelElement | null = null
    if (label) {
      labelEl = document.createElement('label')
      labelEl.className = 'input-label'
      labelEl.textContent = label
      labelEl.htmlFor = inputId
    }

    // Outside label (before main wrapper)
    if (labelEl && (labelPlacement === 'outside' || labelPlacement === 'outside-left')) {
      wrapper.appendChild(labelEl)
    }

    // Main wrapper
    const mainWrapper = document.createElement('div')
    mainWrapper.className = 'input-main-wrapper'

    // Field wrapper
    const fieldWrapper = document.createElement('div')
    fieldWrapper.className = 'input-field-wrapper'

    // Inside label
    if (labelEl && labelPlacement === 'inside') {
      fieldWrapper.appendChild(labelEl)
    }

    // Inner wrapper
    const innerWrapper = document.createElement('div')
    innerWrapper.className = 'input-inner-wrapper'

    // Input element
    const input = document.createElement('input')
    input.className = 'input'
    input.id = inputId
    input.type = type
    input.defaultValue = this._initialValue
    input.value = value
    // Use a space as placeholder when none given to ensure :placeholder-shown works for clear button visibility
    input.placeholder = placeholder

    if (name) input.name = name
    if (isDisabled) input.disabled = true
    if (isReadonly) input.readOnly = true
    if (isRequired) input.required = true
    if (autocomplete) input.autocomplete = autocomplete as AutoFill
    if (isInvalid) input.setAttribute('aria-invalid', 'true')
    if (minlength) input.minLength = parseInt(minlength, 10)
    if (maxlength) input.maxLength = parseInt(maxlength, 10)
    if (min) input.min = min
    if (max) input.max = max
    if (step) input.step = step
    if (pattern) input.pattern = pattern

    // aria-describedby for helper text
    if (description || errorMessage) {
      input.setAttribute('aria-describedby', helperId)
    }

    // Input event
    input.addEventListener('input', () => {
      if (input.disabled || input.readOnly) return
      this.dispatchEvent(new CustomEvent('um-value-change', {
        detail: { value: input.value },
        bubbles: true,
        composed: true,
      }))
    }, { signal })

    this._input = input
    innerWrapper.appendChild(input)

    // Clear button
    if (isClearable && !isDisabled && !isReadonly) {
      const clearBtn = document.createElement('button')
      clearBtn.type = 'button'
      clearBtn.className = 'input-clear-btn'
      clearBtn.setAttribute('aria-label', 'Clear input')
      clearBtn.tabIndex = -1
      clearBtn.appendChild(createXIcon())

      clearBtn.addEventListener('click', () => {
        if (input.disabled || input.readOnly) return
        input.value = ''
        input.focus()
        this.dispatchEvent(new CustomEvent('um-clear', {
          bubbles: true,
          composed: true,
        }))
        this.dispatchEvent(new CustomEvent('um-value-change', {
          detail: { value: '' },
          bubbles: true,
          composed: true,
        }))
      }, { signal })

      innerWrapper.appendChild(clearBtn)
    }

    fieldWrapper.appendChild(innerWrapper)
    mainWrapper.appendChild(fieldWrapper)
    wrapper.appendChild(mainWrapper)

    // Helper text
    if (errorMessage || description) {
      const helper = document.createElement('div')
      helper.className = 'input-helper'
      helper.id = helperId

      if (errorMessage) {
        const errorEl = document.createElement('span')
        errorEl.className = 'input-error'
        errorEl.textContent = errorMessage
        helper.appendChild(errorEl)
      } else if (description) {
        const descEl = document.createElement('span')
        descEl.className = 'input-description'
        descEl.textContent = description
        helper.appendChild(descEl)
      }

      wrapper.appendChild(helper)
    }

    this.replaceChildren(wrapper)
    if (focused && !input.disabled) {
      input.focus()
      if (selectionStart != null && selectionEnd != null) input.setSelectionRange(selectionStart, selectionEnd)
    }
  }

}
