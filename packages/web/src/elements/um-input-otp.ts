import { accessibilityAttributes, syncAriaAttributes } from '@umstack/core'
import '@umstack/core/css/input-otp'

export class UmInputOtp extends HTMLElement {
  static observedAttributes = [...accessibilityAttributes, 'color', 'size', 'length', 'value', 'disabled', 'readonly']

  private _wrapper: HTMLDivElement | null = null
  private _inputs: HTMLInputElement[] = []
  private _digits: string[] | undefined
  private _cellsController: AbortController | undefined

  connectedCallback() {
    this._digits ??= this._fromValue(this.getAttribute('value') || '')
    this._buildDom()
    syncAriaAttributes(this, this.querySelector('[role="group"]'))
  }

  disconnectedCallback() {
    this._cellsController?.abort()
    this._cellsController = undefined
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null) {
    if (oldValue === newValue) return
    if (name === 'value') this._digits = this._fromValue(newValue || '')
    if (!this.isConnected || !this._wrapper) return
    this._patch()
    syncAriaAttributes(this, this.querySelector('[role="group"]'))
  }

  private get _length(): number {
    const attr = this.getAttribute('length')
    const n = attr ? parseInt(attr, 10) : 6
    return Number.isFinite(n) && n > 0 ? n : 6
  }

  private get _isLocked(): boolean {
    return this.hasAttribute('disabled') || this.hasAttribute('readonly')
  }

  private _fromValue(value: string): string[] {
    const digits = value.replace(/\D/g, '').slice(0, this._length)
    return Array.from({ length: this._length }, (_, index) => digits[index] ?? '')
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
    this._cellsController?.abort()
    this._cellsController = new AbortController()
    const { signal } = this._cellsController
    wrapper.replaceChildren()
    this._inputs = []

    const length = this._length
    const previous = this._digits ?? []
    this._digits = Array.from({ length }, (_, index) => previous[index] ?? '')

    for (let i = 0; i < length; i++) {
      const input = document.createElement('input')
      input.className = 'input-otp-cell'
      input.type = 'text'
      input.inputMode = 'numeric'
      input.maxLength = 1
      input.pattern = '[0-9]'
      input.autocomplete = i === 0 ? 'one-time-code' : 'off'
      input.setAttribute('aria-label', `Digit ${i + 1} of ${length}`)
      input.value = this._digits[i] ?? ''

      input.addEventListener('input', () => this._onInput(i), { signal })
      input.addEventListener('keydown', (e) => this._onKeydown(e, i), { signal })
      input.addEventListener('paste', (e) => this._onPaste(e), { signal })
      input.addEventListener('focus', () => input.select(), { signal })

      this._inputs.push(input)
      wrapper.appendChild(input)
    }
  }

  private _syncCells() {
    this._inputs.forEach((input, index) => {
      input.value = this._digits?.[index] ?? ''
    })
  }

  private _commit(next: string[]) {
    this._digits = next
    this._syncCells()
    this._emitChange()
  }

  private _onInput(index: number) {
    const val = this._inputs[index]!.value

    // Restore the model when locked or when the entry contains no usable digits
    if (this._isLocked || (val && !/^\d+$/.test(val))) {
      this._syncCells()
      return
    }

    const next = [...this._digits!]
    if (val) {
      // A multi-digit value comes from browser one-time-code autofill: distribute it forward
      for (let offset = 0; offset < val.length && index + offset < next.length; offset++) {
        next[index + offset] = val[offset]!
      }
    } else {
      next[index] = ''
    }

    this._commit(next)
    if (val) this._inputs[Math.min(index + val.length, this._inputs.length - 1)]!.focus()
  }

  private _onKeydown(e: KeyboardEvent, index: number) {
    if (this.hasAttribute('disabled')) return
    if (e.key === 'Backspace') {
      if (this.hasAttribute('readonly')) return
      const target = this._digits![index] || index === 0 ? index : index - 1
      const next = [...this._digits!]
      next[target] = ''
      e.preventDefault()
      this._commit(next)
      this._inputs[target]!.focus()
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault()
      this._inputs[index - 1]!.focus()
    } else if (e.key === 'ArrowRight' && index < this._inputs.length - 1) {
      e.preventDefault()
      this._inputs[index + 1]!.focus()
    }
  }

  private _onPaste(e: ClipboardEvent) {
    e.preventDefault()
    if (this._isLocked) return
    const data = e.clipboardData?.getData('text') || ''
    const digits = data.replace(/\D/g, '').slice(0, this._inputs.length)
    if (!digits) return

    this._commit(this._fromValue(digits))
    const focusIndex = Math.min(digits.length, this._inputs.length - 1)
    this._inputs[focusIndex]!.focus()
  }

  private _emitChange() {
    const value = this._digits!.join('')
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
    if (isDisabled) { wrapper.dataset.disabled = 'true' } else { delete wrapper.dataset.disabled }
    if (isReadonly) { wrapper.dataset.readonly = 'true' } else { delete wrapper.dataset.readonly }

    // Rebuild cells if length changed, preserving digits by position
    if (this._inputs.length !== this._length) {
      this._createCells()
    }

    this._syncCells()
    for (const input of this._inputs) {
      input.disabled = isDisabled
      input.readOnly = isReadonly
    }
  }
}
