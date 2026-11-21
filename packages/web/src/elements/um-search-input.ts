import '@umstack/core/css/input'
import '@umstack/core/css/search-input'
import { createXIcon } from '../icons.js'

/** Native form-compatible search field. Emits immediate um-value-change and debounced um-search. */
export class UmSearchInput extends HTMLElement {
  private static _counter = 0
  static observedAttributes = [
    'id', 'variant', 'color', 'size', 'radius', 'label-placement', 'clearable', 'disable-animation',
    'name', 'form', 'value', 'default-value', 'debounce-ms', 'placeholder', 'label',
    'aria-label', 'aria-labelledby', 'clear-label', 'description', 'error-message',
    'disabled', 'readonly', 'required', 'minlength', 'maxlength', 'autocomplete',
  ]

  private readonly _baseId = `um-search-${UmSearchInput._counter++}`
  private _input: HTMLInputElement | null = null
  private _wrapper: HTMLElement | null = null
  private _clear: HTMLButtonElement | null = null
  private _value = ''
  private _initialValue = ''
  private _initialized = false
  private _timer: ReturnType<typeof setTimeout> | undefined
  private _pending: string | undefined
  private _controller: AbortController | undefined

  get value() { return this._input?.value ?? this._value }
  set value(value: string) {
    this._cancel()
    this._value = value
    if (this._input) this._input.value = value
    this.setAttribute('value', value)
    this._syncFilled()
  }
  get defaultValue() { return this.getAttribute('default-value') ?? (this._initialized ? this._initialValue : this.getAttribute('value') ?? '') }
  set defaultValue(value: string) { this.setAttribute('default-value', value) }

  connectedCallback() {
    if (!this._initialized) {
      this._initialValue = this.getAttribute('value') ?? ''
      this._value = this.getAttribute('value') ?? this.defaultValue
      this._initialized = true
    }
    this._render()
  }

  disconnectedCallback() {
    this._cancel()
    this._controller?.abort()
    this._controller = undefined
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null) {
    if (oldValue === newValue) return
    if (name === 'value') {
      this._cancel()
      this._value = newValue ?? ''
      if (this._input) this._input.value = this._value
      this._syncFilled()
      return
    }
    if (!this.isConnected) return
    if (name === 'disabled' || name === 'readonly' || name === 'debounce-ms') this._cancel()
    this._render()
  }

  private _cancel() {
    if (this._timer !== undefined) clearTimeout(this._timer)
    this._timer = undefined
    this._pending = undefined
  }

  private _search(value: string) {
    this._cancel()
    if (!this.isConnected || this.hasAttribute('disabled') || this.hasAttribute('readonly')) return
    this.dispatchEvent(new CustomEvent('um-search', { detail: { value }, bubbles: true, composed: true }))
  }

  private _schedule(value: string) {
    this._cancel()
    if (!this.isConnected || this.hasAttribute('disabled') || this.hasAttribute('readonly')) return
    const delay = this.hasAttribute('debounce-ms') ? Number(this.getAttribute('debounce-ms')) : 300
    if (!Number.isFinite(delay) || delay <= 0) { this._search(value); return }
    this._pending = value
    this._timer = setTimeout(() => this._search(value), delay)
  }

  private _change(value: string, shouldSearch = true) {
    if (!this.isConnected || this.hasAttribute('disabled') || this.hasAttribute('readonly')) {
      if (this._input) this._input.value = this._value
      return
    }
    this._value = value
    this._syncFilled()
    this.dispatchEvent(new CustomEvent('um-value-change', { detail: { value }, bubbles: true, composed: true }))
    if (shouldSearch && this._value === value) this._schedule(value)
  }

  private _syncFilled() {
    if (this._value) this._wrapper?.setAttribute('data-filled', 'true')
    else this._wrapper?.removeAttribute('data-filled')
    if (this._clear) {
      this._clear.disabled = !this._value
      this._clear.tabIndex = this._value ? 0 : -1
    }
  }

  private _render() {
    const focused = this._input === document.activeElement
    const start = this._input?.selectionStart
    const end = this._input?.selectionEnd
    if (this._input) this._value = this._input.value
    this._controller?.abort()
    const controller = new AbortController()
    this._controller = controller
    const { signal } = controller
    const inputId = `${this.id || this._baseId}-field`
    const helperId = `${inputId}-helper`
    const labelText = this.getAttribute('label')
    const description = this.getAttribute('description')
    const errorMessage = this.getAttribute('error-message')
    const disabled = this.hasAttribute('disabled')
    const readOnly = this.hasAttribute('readonly')
    const inside = this.getAttribute('label-placement') === 'inside'
    const wrapper = document.createElement('div')
    wrapper.className = 'input-wrapper search-input-wrapper'
    this._wrapper = wrapper
    wrapper.dataset.variant = this.getAttribute('variant') ?? 'bordered'
    wrapper.dataset.color = this.getAttribute('color') ?? 'default'
    wrapper.dataset.size = this.getAttribute('size') ?? 'md'
    wrapper.dataset.labelPlacement = this.getAttribute('label-placement') ?? 'outside'
    if (this.hasAttribute('radius')) wrapper.dataset.radius = this.getAttribute('radius')!
    if (disabled) wrapper.dataset.disabled = 'true'
    if (this.hasAttribute('required')) wrapper.dataset.required = 'true'
    if (errorMessage) wrapper.dataset.invalid = 'true'
    if (this.hasAttribute('disable-animation')) wrapper.dataset.disableAnimation = 'true'
    const label = labelText ? document.createElement('label') : null
    if (label) { label.className = 'input-label'; label.htmlFor = inputId; label.textContent = labelText }
    if (label && !inside) wrapper.append(label)
    const field = document.createElement('div')
    field.className = 'input-field-wrapper'
    if (label && inside) field.append(label)
    const inner = document.createElement('div')
    inner.className = 'input-inner-wrapper'
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    icon.classList.add('search-input-icon')
    icon.setAttribute('aria-hidden', 'true')
    icon.setAttribute('viewBox', '0 0 24 24')
    icon.setAttribute('fill', 'none')
    icon.setAttribute('stroke', 'currentColor')
    icon.setAttribute('stroke-width', '1.5')
    icon.setAttribute('stroke-linecap', 'round')
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
    circle.setAttribute('cx', '10.5'); circle.setAttribute('cy', '10.5'); circle.setAttribute('r', '7.5')
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    path.setAttribute('d', 'm16 16 5 5')
    icon.append(circle, path)
    inner.append(icon)
    const input = document.createElement('input')
    input.className = 'input search-input'
    input.type = 'search'
    input.id = inputId
    input.defaultValue = this.defaultValue
    input.value = this._value
    input.placeholder = this.getAttribute('placeholder') ?? 'Search…'
    input.autocomplete = (this.getAttribute('autocomplete') ?? 'off') as AutoFill
    input.disabled = disabled
    input.readOnly = readOnly
    input.required = this.hasAttribute('required')
    for (const name of ['name', 'form', 'minlength', 'maxlength', 'aria-labelledby']) {
      if (this.hasAttribute(name)) input.setAttribute(name, this.getAttribute(name)!)
    }
    const ariaLabel = this.getAttribute('aria-label') ?? (!labelText && !this.hasAttribute('aria-labelledby') ? 'Search' : null)
    if (ariaLabel) input.setAttribute('aria-label', ariaLabel)
    if (errorMessage) input.setAttribute('aria-invalid', 'true')
    if (description || errorMessage) input.setAttribute('aria-describedby', helperId)
    let composing = false
    input.addEventListener('compositionstart', () => {
      composing = true
      this._cancel()
    }, { signal })
    input.addEventListener('compositionend', () => {
      if (!composing) return
      composing = false
      this._schedule(input.value)
    }, { signal })
    input.addEventListener('input', event => {
      this._change(input.value, !composing && !(event instanceof InputEvent && event.isComposing))
    }, { signal })
    input.addEventListener('keydown', event => {
      if (event.key === 'Enter' && !composing && !event.isComposing) this._search(this._pending ?? input.value)
    }, { signal })
    this._input = input
    inner.append(input)
    this._clear = null
    if (this.getAttribute('clearable') !== 'false' && !disabled && !readOnly) {
      const clear = document.createElement('button')
      clear.className = 'search-input-clear'
      clear.type = 'button'
      clear.setAttribute('aria-label', this.getAttribute('clear-label') ?? `Clear ${labelText ?? ariaLabel ?? 'search'}`)
      const x = createXIcon()
      x.setAttribute('aria-hidden', 'true')
      clear.append(x)
      clear.addEventListener('click', () => {
        if (!this._value || this.hasAttribute('disabled') || this.hasAttribute('readonly')) return
        input.value = ''
        input.focus()
        this._change('')
        this.dispatchEvent(new CustomEvent('um-clear', { bubbles: true, composed: true }))
      }, { signal })
      this._clear = clear
      inner.append(clear)
    }
    field.append(inner)
    wrapper.append(field)
    if (description || errorMessage) {
      const helper = document.createElement('div')
      helper.className = 'input-helper'
      helper.id = helperId
      const text = document.createElement('span')
      text.className = errorMessage ? 'input-error' : 'input-description'
      text.textContent = errorMessage || description
      helper.append(text)
      wrapper.append(helper)
    }
    this._syncFilled()
    this.replaceChildren(wrapper)
    input.form?.addEventListener('reset', event => {
      queueMicrotask(() => {
        if (signal.aborted || event.defaultPrevented || !this.isConnected) return
        this._cancel()
        this._value = this.defaultValue
        input.value = this._value
        this._syncFilled()
      })
    }, { signal })
    if (focused && !disabled) {
      input.focus()
      if (start != null && end != null) input.setSelectionRange(start, end)
    }
  }
}
