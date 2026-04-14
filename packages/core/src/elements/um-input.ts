import '../css/input.css'

function createClearSvg(): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('fill', 'none')
  svg.setAttribute('stroke', 'currentColor')
  svg.setAttribute('stroke-width', '2')
  svg.setAttribute('stroke-linecap', 'round')
  svg.setAttribute('stroke-linejoin', 'round')
  const line1 = document.createElementNS('http://www.w3.org/2000/svg', 'line')
  line1.setAttribute('x1', '18')
  line1.setAttribute('y1', '6')
  line1.setAttribute('x2', '6')
  line1.setAttribute('y2', '18')
  const line2 = document.createElementNS('http://www.w3.org/2000/svg', 'line')
  line2.setAttribute('x1', '6')
  line2.setAttribute('y1', '6')
  line2.setAttribute('x2', '18')
  line2.setAttribute('y2', '18')
  svg.appendChild(line1)
  svg.appendChild(line2)
  return svg
}

export class UmInput extends HTMLElement {
  static observedAttributes = [
    'variant', 'color', 'size', 'radius', 'label-placement',
    'type', 'name', 'value', 'placeholder', 'label', 'description',
    'error-message', 'disabled', 'readonly', 'required', 'clearable',
    'autocomplete', 'minlength', 'maxlength', 'min', 'max', 'step', 'pattern',
  ]

  private _input: HTMLInputElement | null = null

  connectedCallback() {
    this._render()
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null) {
    if (!this.isConnected) return

    // Optimize: for value changes, just sync the inner input
    if (name === 'value' && this._input) {
      this._input.value = newValue ?? ''
      return
    }

    this._render()
  }

  private _render() {
    const variant = this.getAttribute('variant')
    const color = this.getAttribute('color')
    const size = this.getAttribute('size')
    const radius = this.getAttribute('radius')
    const labelPlacement = this.getAttribute('label-placement') || 'outside'
    const type = this.getAttribute('type') || 'text'
    const name = this.getAttribute('name')
    const value = this.getAttribute('value') || ''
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

    const isInvalid = errorMessage != null && errorMessage !== ''

    // Generate unique IDs
    const baseId = this.id || `um-input-${UmInput._counter++}`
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
      this.dispatchEvent(new CustomEvent('um-value-change', {
        detail: { value: input.value },
        bubbles: true,
        composed: true,
      }))
    })

    this._input = input
    innerWrapper.appendChild(input)

    // Clear button
    if (isClearable && !isDisabled && !isReadonly) {
      const clearBtn = document.createElement('button')
      clearBtn.type = 'button'
      clearBtn.className = 'input-clear-btn'
      clearBtn.setAttribute('aria-label', 'Clear input')
      clearBtn.tabIndex = -1
      clearBtn.appendChild(createClearSvg())

      clearBtn.addEventListener('click', () => {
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
      })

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
  }

  private static _counter = 0
}
