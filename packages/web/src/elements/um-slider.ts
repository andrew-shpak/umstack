import { accessibilityAttributes, syncAriaAttributes } from '@umstack/core'
import '@umstack/core/css/slider'

let sliderId = 0

export class UmSlider extends HTMLElement {
  static observedAttributes = [...accessibilityAttributes,
    'color', 'size', 'min', 'max', 'step',
    'value', 'label', 'show-value', 'disabled', 'name',
    'aria-label', 'aria-labelledby',
  ]

  private _wrapper: HTMLDivElement | null = null
  private _input: HTMLInputElement | null = null
  private _labelWrapper: HTMLDivElement | null = null
  private _labelEl: HTMLLabelElement | null = null
  private _valueEl: HTMLSpanElement | null = null
  private _formAbort: AbortController | null = null

  /** Current (possibly user-edited) value of the native range. */
  get value(): number { return this._input ? Number(this._input.value) : Number(this.getAttribute('value') ?? this.getAttribute('min') ?? 0) }
  set value(value: number) {
    if (!this._input) { this.setAttribute('value', String(value)); return }
    this._input.value = String(value)
    this._sync()
  }

  connectedCallback() {
    if (!this._input) this._buildDom()
    else this._patch()
    this._listenForReset()
    syncAriaAttributes(this, this.querySelector('input[type="range"]'))
  }

  disconnectedCallback() {
    this._formAbort?.abort()
    this._formAbort = null
  }

  attributeChangedCallback(name: string) {
    if (!this._input) return
    this._patch()
    // A changed value attribute is both the new reset default and the live value.
    if (name === 'value') this._input.value = this._input.defaultValue
    // Re-assigning sanitizes the live value against changed constraints (not every engine does it eagerly).
    else if (name === 'min' || name === 'max' || name === 'step') this._input.value = this._input.value
    this._sync()
    syncAriaAttributes(this, this.querySelector('input[type="range"]'))
  }

  private _buildDom() {
    const wrapper = document.createElement('div')
    wrapper.className = 'slider'

    const labelWrapper = document.createElement('div')
    labelWrapper.className = 'slider-label-wrapper'
    this._labelWrapper = labelWrapper

    const labelEl = document.createElement('label')
    labelEl.className = 'slider-label'
    this._labelEl = labelEl
    labelWrapper.appendChild(labelEl)

    const valueEl = document.createElement('span')
    valueEl.className = 'slider-value'
    this._valueEl = valueEl
    labelWrapper.appendChild(valueEl)

    wrapper.appendChild(labelWrapper)

    const input = document.createElement('input')
    input.className = 'slider-input'
    input.type = 'range'
    input.id = `um-slider-${++sliderId}`
    labelEl.htmlFor = input.id
    this._input = input

    input.addEventListener('input', () => {
      this._sync()
      this.dispatchEvent(new CustomEvent('um-change', {
        detail: { value: Number(input.value) },
        bubbles: true,
        composed: true,
      }))
    })

    wrapper.appendChild(input)

    this._wrapper = wrapper
    this.replaceChildren(wrapper)
    this._patch()
    input.value = input.defaultValue
    this._sync()
  }

  private _listenForReset() {
    this._formAbort?.abort()
    const form = this._input?.form
    if (!form) return
    this._formAbort = new AbortController()
    // Native reset restores the value attribute after the event; re-sync visuals afterwards.
    form.addEventListener('reset', () => queueMicrotask(() => this._sync()), { signal: this._formAbort.signal })
  }

  private _patch() {
    const wrapper = this._wrapper!
    const input = this._input!

    const color = this.getAttribute('color')
    const size = this.getAttribute('size')
    const isDisabled = this.hasAttribute('disabled')
    const label = this.getAttribute('label')
    const showValue = this.hasAttribute('show-value')
    const name = this.getAttribute('name')
    const ariaLabel = this.getAttribute('aria-label')
    const ariaLabelledby = this.getAttribute('aria-labelledby')

    if (color) { wrapper.dataset.color = color } else { delete wrapper.dataset.color }
    if (size) { wrapper.dataset.size = size } else { delete wrapper.dataset.size }
    if (isDisabled) { wrapper.dataset.disabled = 'true' } else { delete wrapper.dataset.disabled }

    // Constraints are applied before the default so the browser sanitizes against the final range.
    input.min = this.getAttribute('min') ?? '0'
    input.max = this.getAttribute('max') ?? '100'
    input.step = this.getAttribute('step') ?? '1'
    const defaultValue = this.getAttribute('value')
    // Without a value attribute the slider starts (and resets) at min, matching the Remix adapter.
    input.defaultValue = defaultValue ?? input.min
    input.disabled = isDisabled
    if (name) { input.name = name } else { input.removeAttribute('name') }
    if (ariaLabel) input.setAttribute('aria-label', ariaLabel)
    else input.removeAttribute('aria-label')
    if (ariaLabelledby) input.setAttribute('aria-labelledby', ariaLabelledby)
    else input.removeAttribute('aria-labelledby')

    this._labelWrapper!.style.display = (label || showValue) ? '' : 'none'
    this._labelEl!.style.display = label ? '' : 'none'
    this._labelEl!.textContent = label || ''
    this._valueEl!.style.display = showValue ? '' : 'none'
  }

  /** Mirror the sanitized native value into the fill and value display. */
  private _sync() {
    const input = this._input!
    const min = Number(input.min)
    const max = Number(input.max)
    const value = Number(input.value)
    const range = max - min
    const pct = range > 0 ? ((value - min) / range) * 100 : 0
    input.style.setProperty('--slider-percent', `${Math.min(100, Math.max(0, pct))}%`)
    this._valueEl!.textContent = input.value
  }
}
