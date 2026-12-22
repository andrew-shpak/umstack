import { accessibilityAttributes, syncAriaAttributes } from '@umstack/core'
import '@umstack/core/css/textarea'
import { createXIcon } from '../icons.js'

export class UmTextarea extends HTMLElement {
  static observedAttributes = [...accessibilityAttributes,
    'variant', 'color', 'size', 'radius', 'label-placement',
    'name', 'value', 'placeholder', 'label', 'description',
    'error-message', 'rows', 'disabled', 'readonly', 'required',
    'clearable', 'minlength', 'maxlength',
  ]

  private _textarea: HTMLTextAreaElement | null = null
  private _wrapper: HTMLElement | null = null
  private _labelEl: HTMLLabelElement | null = null
  private _innerWrapper: HTMLElement | null = null
  private _helperEl: HTMLElement | null = null
  private _clearBtn: HTMLButtonElement | null = null
  private _baseId: string = ''
  private _textareaId: string = ''
  private _helperId: string = ''

  private static _counter = 0

  connectedCallback() {
    this._baseId = this.id || `um-textarea-${UmTextarea._counter++}`
    this._textareaId = `${this._baseId}-field`
    this._helperId = `${this._baseId}-helper`
    this._buildDom()
    syncAriaAttributes(this, this.querySelector('textarea'))
  }

  attributeChangedCallback(name: string, _oldValue: string | null, newValue: string | null) {
    if (!this.isConnected || !this._textarea) return

    if (name === 'value') {
      this._textarea.value = newValue ?? ''
      return
    }

    if (name === 'label-placement' || name === 'label') {
      const currentValue = this._textarea.value
      this._buildDom()
      this._textarea.value = currentValue
      syncAriaAttributes(this, this.querySelector('textarea'))
      return
    }

    this._patch()
    syncAriaAttributes(this, this.querySelector('textarea'))
  }

  private _buildDom() {
    const labelPlacement = this.getAttribute('label-placement') || 'outside'

    const wrapper = document.createElement('div')
    wrapper.className = 'textarea-wrapper'

    const labelText = this.getAttribute('label')
    let labelEl: HTMLLabelElement | null = null
    if (labelText) {
      labelEl = document.createElement('label')
      labelEl.className = 'textarea-label'
      labelEl.textContent = labelText
      labelEl.htmlFor = this._textareaId
    }
    this._labelEl = labelEl

    if (labelEl && (labelPlacement === 'outside' || labelPlacement === 'outside-left')) {
      wrapper.appendChild(labelEl)
    }

    const fieldWrapper = document.createElement('div')
    fieldWrapper.className = 'textarea-field-wrapper'

    if (labelEl && labelPlacement === 'inside') {
      fieldWrapper.appendChild(labelEl)
    }

    const innerWrapper = document.createElement('div')
    innerWrapper.className = 'textarea-inner-wrapper'

    const textarea = document.createElement('textarea')
    textarea.className = 'textarea'
    textarea.id = this._textareaId

    textarea.addEventListener('input', () => {
      this.dispatchEvent(new CustomEvent('um-value-change', {
        detail: { value: textarea.value },
        bubbles: true,
        composed: true,
      }))
    })

    this._textarea = textarea
    innerWrapper.appendChild(textarea)

    const clearBtn = document.createElement('button')
    clearBtn.type = 'button'
    clearBtn.className = 'clear-button'
    clearBtn.setAttribute('aria-label', 'Clear textarea')
    clearBtn.tabIndex = -1
    clearBtn.appendChild(createXIcon())

    clearBtn.addEventListener('click', () => {
      textarea.value = ''
      textarea.focus()
      this.dispatchEvent(new CustomEvent('um-clear', {
        bubbles: true,
        composed: true,
      }))
      this.dispatchEvent(new CustomEvent('um-value-change', {
        detail: { value: '' },
        bubbles: true,
        composed: true,
      }))
    })

    this._clearBtn = clearBtn
    innerWrapper.appendChild(clearBtn)

    fieldWrapper.appendChild(innerWrapper)
    wrapper.appendChild(fieldWrapper)

    const helperEl = document.createElement('div')
    helperEl.className = 'textarea-helper'
    helperEl.id = this._helperId
    this._helperEl = helperEl
    wrapper.appendChild(helperEl)

    this._wrapper = wrapper
    this._innerWrapper = innerWrapper

    this.replaceChildren(wrapper)
    this._patch()
  }

  private _patch() {
    const wrapper = this._wrapper!
    const textarea = this._textarea!
    const clearBtn = this._clearBtn!
    const helperEl = this._helperEl!

    const variant = this.getAttribute('variant')
    const color = this.getAttribute('color')
    const size = this.getAttribute('size')
    const radius = this.getAttribute('radius')
    const labelPlacement = this.getAttribute('label-placement') || 'outside'
    const name = this.getAttribute('name')
    const value = this.getAttribute('value') || ''
    const placeholder = this.getAttribute('placeholder') || ' '
    const label = this.getAttribute('label')
    const description = this.getAttribute('description')
    const errorMessage = this.getAttribute('error-message')
    const rows = this.getAttribute('rows')
    const isDisabled = this.hasAttribute('disabled')
    const isReadonly = this.hasAttribute('readonly')
    const isRequired = this.hasAttribute('required')
    const clearableAttr = this.getAttribute('clearable')
    const isClearable = clearableAttr !== 'false'
    const minlength = this.getAttribute('minlength')
    const maxlength = this.getAttribute('maxlength')

    const isInvalid = errorMessage != null && errorMessage !== ''

    if (variant) { wrapper.dataset.variant = variant } else { delete wrapper.dataset.variant }
    if (color) { wrapper.dataset.color = color } else { delete wrapper.dataset.color }
    if (size) { wrapper.dataset.size = size } else { delete wrapper.dataset.size }
    if (radius) { wrapper.dataset.radius = radius } else { delete wrapper.dataset.radius }
    wrapper.dataset.labelPlacement = labelPlacement
    if (isDisabled) { wrapper.dataset.disabled = 'true' } else { delete wrapper.dataset.disabled }
    if (isRequired) { wrapper.dataset.required = 'true' } else { delete wrapper.dataset.required }
    if (isInvalid) { wrapper.dataset.invalid = 'true' } else { delete wrapper.dataset.invalid }

    if (this._labelEl && label) {
      this._labelEl.textContent = label
    } else if (this._labelEl && !label) {
      this._labelEl.remove()
      this._labelEl = null
    }

    textarea.value = value
    textarea.placeholder = placeholder
    if (name) { textarea.name = name } else { textarea.removeAttribute('name') }
    textarea.disabled = isDisabled
    textarea.readOnly = isReadonly
    textarea.required = isRequired
    if (rows) { textarea.rows = parseInt(rows, 10) } else { textarea.removeAttribute('rows') }
    if (isInvalid) { textarea.setAttribute('aria-invalid', 'true') } else { textarea.removeAttribute('aria-invalid') }
    if (minlength) { textarea.minLength = parseInt(minlength, 10) } else { textarea.removeAttribute('minlength') }
    if (maxlength) { textarea.maxLength = parseInt(maxlength, 10) } else { textarea.removeAttribute('maxlength') }

    if (description || errorMessage) {
      textarea.setAttribute('aria-describedby', this._helperId)
    } else {
      textarea.removeAttribute('aria-describedby')
    }

    const showClear = isClearable && !isDisabled && !isReadonly
    if (showClear) {
      if (!clearBtn.parentElement) {
        this._innerWrapper!.appendChild(clearBtn)
      }
    } else {
      if (clearBtn.parentElement) {
        clearBtn.remove()
      }
    }

    while (helperEl.firstChild) {
      helperEl.removeChild(helperEl.firstChild)
    }
    if (errorMessage) {
      const errorEl = document.createElement('span')
      errorEl.className = 'input-error'
      errorEl.textContent = errorMessage
      helperEl.appendChild(errorEl)
      if (!helperEl.parentElement) wrapper.appendChild(helperEl)
    } else if (description) {
      const descEl = document.createElement('span')
      descEl.className = 'input-description'
      descEl.textContent = description
      helperEl.appendChild(descEl)
      if (!helperEl.parentElement) wrapper.appendChild(helperEl)
    } else {
      helperEl.remove()
    }
  }
}
