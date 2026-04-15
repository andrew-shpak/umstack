import '@umstack/core/css/slider'

export class UmSlider extends HTMLElement {
  static observedAttributes = [
    'color', 'size', 'min', 'max', 'step',
    'value', 'label', 'show-value', 'disabled', 'name',
  ]

  private _wrapper: HTMLDivElement | null = null
  private _input: HTMLInputElement | null = null
  private _labelWrapper: HTMLDivElement | null = null
  private _labelEl: HTMLLabelElement | null = null
  private _valueEl: HTMLSpanElement | null = null

  connectedCallback() {
    this._buildDom()
  }

  attributeChangedCallback() {
    if (!this.isConnected || !this._input) return
    this._patch()
  }

  private _buildDom() {
    const wrapper = document.createElement('div')
    wrapper.className = 'slider'

    // Label wrapper (conditional)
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

    // Range input
    const input = document.createElement('input')
    input.className = 'slider-input'
    input.type = 'range'
    this._input = input

    input.addEventListener('input', () => {
      const val = Number(input.value)
      this._updatePercent(val)
      this._updateValueDisplay(val)
      this.dispatchEvent(new CustomEvent('um-change', {
        detail: { value: val },
        bubbles: true,
        composed: true,
      }))
    })

    wrapper.appendChild(input)

    this._wrapper = wrapper
    this.replaceChildren(wrapper)
    this._patch()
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

    const min = Number(this.getAttribute('min') ?? 0)
    const max = Number(this.getAttribute('max') ?? 100)
    const step = Number(this.getAttribute('step') ?? 1)
    const value = Number(this.getAttribute('value') ?? min)

    if (color) { wrapper.dataset.color = color } else { delete wrapper.dataset.color }
    if (size) { wrapper.dataset.size = size } else { delete wrapper.dataset.size }
    if (isDisabled) { wrapper.dataset.disabled = 'true' } else { delete wrapper.dataset.disabled }

    input.min = String(min)
    input.max = String(max)
    input.step = String(step)
    input.value = String(value)
    input.disabled = isDisabled
    if (name) { input.name = name } else { input.removeAttribute('name') }

    this._updatePercent(value)

    // Label wrapper visibility
    const hasLabel = Boolean(label)
    this._labelWrapper!.style.display = (hasLabel || showValue) ? '' : 'none'
    this._labelEl!.style.display = hasLabel ? '' : 'none'
    this._labelEl!.textContent = label || ''
    this._valueEl!.style.display = showValue ? '' : 'none'
    this._updateValueDisplay(value)
  }

  private _updatePercent(value: number) {
    const min = Number(this.getAttribute('min') ?? 0)
    const max = Number(this.getAttribute('max') ?? 100)
    const range = Math.max(max - min, 1)
    const pct = ((value - min) / range) * 100
    this._input!.style.setProperty('--slider-percent', `${pct}%`)
  }

  private _updateValueDisplay(value: number) {
    if (this._valueEl) {
      this._valueEl.textContent = String(value)
    }
  }
}
