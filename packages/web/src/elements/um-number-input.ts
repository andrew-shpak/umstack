import { accessibilityAttributes, syncAriaAttributes } from '@umstack/core'
import '@umstack/core/css/number-input'

export class UmNumberInput extends HTMLElement {
  static observedAttributes = [...accessibilityAttributes,
    'variant', 'color', 'size', 'radius', 'label-placement',
    'name', 'value', 'min', 'max', 'step', 'placeholder',
    'label', 'description', 'error-message',
    'disabled', 'readonly', 'required',
    'hide-stepper', 'full-width',
  ]

  private static _counter = 0

  private _input: HTMLInputElement | null = null
  private readonly _baseId = `um-number-input-${UmNumberInput._counter++}`
  private _controller: AbortController | undefined
  private _initialValue: string | undefined

  connectedCallback() {
    this._render()
    syncAriaAttributes(this, this.querySelector('input.number-input'))
  }

  disconnectedCallback() {
    this._controller?.abort()
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null) {
    if (!this.isConnected || oldValue === newValue) return

    if (name === 'value') this._initialValue = newValue ?? ''
    if (name === 'value' && this._input) {
      this._input.defaultValue = this._initialValue!
      this._input.value = newValue ?? ''
      return
    }

    this._render()
    syncAriaAttributes(this, this.querySelector('input.number-input'))
  }

  private _render() {
    const focused = this._input === document.activeElement
    const selectionStart = this._input?.selectionStart
    const selectionEnd = this._input?.selectionEnd
    const draft = this._input?.value
    this._controller?.abort()
    this._controller = new AbortController()
    const { signal } = this._controller
    this._initialValue ??= this.getAttribute('value') ?? ''
    const variant = this.getAttribute('variant')
    const color = this.getAttribute('color')
    const size = this.getAttribute('size')
    const radius = this.getAttribute('radius')
    const labelPlacement = this.getAttribute('label-placement') || 'outside'
    const name = this.getAttribute('name')
    const value = draft ?? this.getAttribute('value') ?? ''
    const min = this.getAttribute('min')
    const max = this.getAttribute('max')
    const step = this.getAttribute('step')
    const placeholder = this.getAttribute('placeholder') || ''
    const label = this.getAttribute('label')
    const description = this.getAttribute('description')
    const errorMessage = this.getAttribute('error-message')
    const isDisabled = this.hasAttribute('disabled')
    const isReadonly = this.hasAttribute('readonly')
    const isRequired = this.hasAttribute('required')
    const hideStepper = this.hasAttribute('hide-stepper')
    const fullWidth = this.getAttribute('full-width') !== 'false'

    const isInvalid = errorMessage != null && errorMessage !== ''
    const baseId = this.id || this._baseId
    const inputId = `${baseId}-field`
    const helperId = `${baseId}-helper`

    // Wrapper
    const wrapper = document.createElement('div')
    wrapper.className = 'number-input-wrapper'

    if (variant) wrapper.dataset.variant = variant
    if (color) wrapper.dataset.color = color
    if (size) wrapper.dataset.size = size
    if (radius) wrapper.dataset.radius = radius
    wrapper.dataset.labelPlacement = labelPlacement
    if (isDisabled) wrapper.dataset.disabled = 'true'
    if (isRequired) wrapper.dataset.required = 'true'
    if (isInvalid) wrapper.dataset.invalid = 'true'
    if (fullWidth) wrapper.dataset.fullWidth = 'true'

    // Label
    let labelEl: HTMLLabelElement | null = null
    if (label) {
      labelEl = document.createElement('label')
      labelEl.className = 'number-input-label'
      labelEl.textContent = label
      labelEl.htmlFor = inputId
    }

    // Outside label
    if (labelEl && labelPlacement !== 'inside') {
      wrapper.appendChild(labelEl)
    }

    // Field wrapper
    const fieldWrapper = document.createElement('div')
    fieldWrapper.className = 'number-input-field-wrapper'

    // Inside label
    if (labelEl && labelPlacement === 'inside') {
      fieldWrapper.appendChild(labelEl)
    }

    // Inner wrapper
    const innerWrapper = document.createElement('div')
    innerWrapper.className = 'number-input-inner-wrapper'

    // Input
    const input = document.createElement('input')
    input.className = 'number-input'
    input.id = inputId
    input.type = 'text'
    input.inputMode = 'decimal'
    input.defaultValue = this._initialValue
    input.value = value
    input.autocomplete = 'off'
    if (placeholder) input.placeholder = placeholder
    if (name) input.name = name
    if (isDisabled) input.disabled = true
    if (isReadonly) input.readOnly = true
    if (isRequired) input.required = true
    if (min) input.setAttribute('min', min)
    if (max) input.setAttribute('max', max)
    if (step) input.setAttribute('step', step)
    if (isInvalid) input.setAttribute('aria-invalid', 'true')
    if (description || errorMessage) {
      input.setAttribute('aria-describedby', helperId)
    }

    input.addEventListener('input', () => {
      if (input.disabled || input.readOnly) return
      this.dispatchEvent(new CustomEvent('um-value-change', {
        detail: { value: input.value },
        bubbles: true,
        composed: true,
      }))
    }, { signal })

    input.addEventListener('keydown', event => {
      if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
      if (input.disabled || input.readOnly) return
      event.preventDefault()
      this._step(input, event.key === 'ArrowUp' ? 'up' : 'down')
    }, { signal })

    this._input = input
    innerWrapper.appendChild(input)

    // Stepper
    if (!hideStepper && !isReadonly) {
      const stepperWrapper = document.createElement('div')
      stepperWrapper.className = 'number-input-stepper-wrapper'

      const incBtn = this._createStepperButton('up', 'Increase value', input, isDisabled)
      const decBtn = this._createStepperButton('down', 'Decrease value', input, isDisabled)

      stepperWrapper.appendChild(incBtn)
      stepperWrapper.appendChild(decBtn)
      innerWrapper.appendChild(stepperWrapper)
    }

    fieldWrapper.appendChild(innerWrapper)
    wrapper.appendChild(fieldWrapper)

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
    if (focused && !isDisabled) {
      input.focus()
      if (selectionStart != null && selectionEnd != null) input.setSelectionRange(selectionStart, selectionEnd)
    }
  }

  private _createStepperButton(
    direction: 'up' | 'down',
    ariaLabel: string,
    input: HTMLInputElement,
    isDisabled: boolean,
  ): HTMLButtonElement {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'number-input-stepper'
    btn.setAttribute('aria-label', ariaLabel)
    if (isDisabled) btn.disabled = true

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    svg.classList.add('number-input-stepper-icon')
    svg.setAttribute('viewBox', '0 0 24 24')
    svg.setAttribute('fill', 'none')
    svg.setAttribute('stroke', 'currentColor')
    svg.setAttribute('stroke-width', '2.25')
    svg.setAttribute('stroke-linecap', 'round')
    svg.setAttribute('stroke-linejoin', 'round')

    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    path.setAttribute('d', direction === 'up' ? 'M6 14l6-6 6 6' : 'M6 10l6 6 6-6')
    svg.appendChild(path)
    btn.appendChild(svg)

    btn.addEventListener('click', () => this._step(input, direction), { signal: this._controller!.signal })

    return btn
  }

  private _step(input: HTMLInputElement, direction: 'up' | 'down') {
    if (input.disabled || input.readOnly) return

    const stepAttr = input.getAttribute('step')
    const parsedStep = stepAttr ? Number(stepAttr) : 1
    const stepValue = Number.isFinite(parsedStep) && parsedStep > 0 ? parsedStep : 1
    const minValue = input.getAttribute('min') ? parseFloat(input.getAttribute('min')!) : undefined
    const maxValue = input.getAttribute('max') ? parseFloat(input.getAttribute('max')!) : undefined
    const parsedValue = parseFloat(input.value)
    const currentValue = Number.isFinite(parsedValue) ? parsedValue : minValue ?? 0
    const mult = direction === 'up' ? 1 : -1
    const precision = Math.min(15, Math.max(this._getStepPrecision(stepValue), this._getStepPrecision(currentValue)))
    let nextValue = Number((currentValue + mult * stepValue).toFixed(precision))

    if (minValue !== undefined) nextValue = Math.max(nextValue, minValue)
    if (maxValue !== undefined) nextValue = Math.min(nextValue, maxValue)

    input.value = String(nextValue)
    input.focus()
    input.dispatchEvent(new Event('input', { bubbles: true }))
  }

  private _getStepPrecision(step: number): number {
    const [coefficient, exponent = '0'] = String(step).toLowerCase().split('e')
    const [, decimal = ''] = coefficient!.split('.')
    return Math.max(0, decimal.length - Number(exponent))
  }

}
