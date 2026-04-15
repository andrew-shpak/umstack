import '@umstack/core/css/input-otp'

export class UmInputOtp extends HTMLElement {
  static observedAttributes = ['color', 'size', 'length', 'value', 'disabled', 'readonly']

  private _wrapper: HTMLDivElement | null = null
  private _inputs: HTMLInputElement[] = []

  connectedCallback() {
    this._buildDom()
  }

  attributeChangedCallback() {
    if (!this.isConnected || !this._wrapper) return
    this._patch()
  }

  private get _length(): number {
    const attr = this.getAttribute('length')
    const n = attr ? parseInt(attr, 10) : 6
    return Number.isFinite(n) && n > 0 ? n : 6
  }

  private _buildDom() {
    const wrapper = document.createElement('div')
    wrapper.className = 'input-otp'
    wrapper.setAttribute('role', 'group')
    wrapper.setAttribute('aria-label', 'One-time password')
    this._wrapper = wrapper

    this._createCells()
    this.replaceChildren(wrapper)
    this._patch()
  }

  private _createCells() {
    const wrapper = this._wrapper!
    // Remove existing children safely
    while (wrapper.firstChild) {
      wrapper.removeChild(wrapper.firstChild)
    }
    this._inputs = []

    const length = this._length
    const currentValue = this.getAttribute('value') || ''

    for (let i = 0; i < length; i++) {
      const input = document.createElement('input')
      input.className = 'input-otp-cell'
      input.type = 'text'
      input.inputMode = 'numeric'
      input.maxLength = 1
      input.pattern = '[0-9]'
      input.autocomplete = 'one-time-code'
      input.setAttribute('aria-label', `Digit ${i + 1} of ${length}`)
      input.value = currentValue[i] || ''

      input.addEventListener('input', (e) => this._onInput(e, i))
      input.addEventListener('keydown', (e) => this._onKeydown(e, i))
      input.addEventListener('paste', (e) => this._onPaste(e))
      input.addEventListener('focus', () => input.select())

      this._inputs.push(input)
      wrapper.appendChild(input)
    }
  }

  private _onInput(_e: Event, index: number) {
    const input = this._inputs[index]
    const val = input.value

    // Only allow digits
    if (val && !/^\d$/.test(val)) {
      input.value = ''
      return
    }

    if (val && index < this._inputs.length - 1) {
      this._inputs[index + 1].focus()
    }

    this._emitChange()
  }

  private _onKeydown(e: KeyboardEvent, index: number) {
    if (e.key === 'Backspace') {
      const input = this._inputs[index]
      if (!input.value && index > 0) {
        this._inputs[index - 1].focus()
        this._inputs[index - 1].value = ''
        e.preventDefault()
        this._emitChange()
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      this._inputs[index - 1].focus()
    } else if (e.key === 'ArrowRight' && index < this._inputs.length - 1) {
      this._inputs[index + 1].focus()
    }
  }

  private _onPaste(e: ClipboardEvent) {
    e.preventDefault()
    const data = e.clipboardData?.getData('text') || ''
    const digits = data.replace(/\D/g, '').slice(0, this._inputs.length)

    for (let i = 0; i < this._inputs.length; i++) {
      this._inputs[i].value = digits[i] || ''
    }

    const focusIndex = Math.min(digits.length, this._inputs.length - 1)
    this._inputs[focusIndex].focus()
    this._emitChange()
  }

  private _emitChange() {
    const value = this._inputs.map((i) => i.value).join('')
    this.dispatchEvent(
      new CustomEvent('um-change', {
        detail: { value },
        bubbles: true,
        composed: true,
      }),
    )
  }

  private _patch() {
    const wrapper = this._wrapper!

    const color = this.getAttribute('color')
    const size = this.getAttribute('size')
    const isDisabled = this.hasAttribute('disabled')
    const isReadonly = this.hasAttribute('readonly')

    if (color) { wrapper.dataset.color = color } else { delete wrapper.dataset.color }
    if (size) { wrapper.dataset.size = size } else { delete wrapper.dataset.size }
    wrapper.dataset.disabled = isDisabled ? 'true' : ''
    if (!isDisabled) delete wrapper.dataset.disabled

    // Rebuild cells if length changed
    if (this._inputs.length !== this._length) {
      this._createCells()
    }

    // Sync value
    const val = this.getAttribute('value') || ''
    for (let i = 0; i < this._inputs.length; i++) {
      this._inputs[i].value = val[i] || ''
      this._inputs[i].disabled = isDisabled
      this._inputs[i].readOnly = isReadonly
    }
  }
}
