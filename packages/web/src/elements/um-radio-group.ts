import { accessibilityAttributes, syncAriaAttributes } from '@umstack/core'
import '@umstack/core/css/radio'
import type { UmRadio } from './um-radio.js'

export class UmRadioGroup extends HTMLElement {
  static observedAttributes = [...accessibilityAttributes, 'orientation', 'disabled', 'name', 'value', 'color', 'size', 'required']

  private _wrapper: HTMLDivElement | null = null

  /** Value of the currently selected radio, or the default when nothing is rendered yet. */
  get value(): string | null {
    const checked = this._wrapper?.querySelector<HTMLInputElement>('input[type="radio"]:checked')
    return checked ? checked.value : this.getAttribute('value')
  }
  set value(value: string | null) {
    for (const radio of this._radios()) radio.checked = value !== null && radio.getAttribute('value') === value
  }

  connectedCallback() {
    if (!this._wrapper) this._buildDom()
    else this._patch()
    syncAriaAttributes(this, this.querySelector('.radio-group'))
  }

  attributeChangedCallback(name: string) {
    if (!this._wrapper) return
    this._patch()
    // A changed value attribute is both the new reset default and the live selection.
    this._syncRadios(name === 'value')
    syncAriaAttributes(this, this.querySelector('.radio-group'))
  }

  private _radios(): UmRadio[] {
    return [...(this._wrapper?.querySelectorAll<UmRadio>('um-radio') ?? [])]
      .filter(radio => radio.closest('um-radio-group') === this && typeof radio.syncGroup === 'function')
  }

  private _syncRadios(applyDefault: boolean) {
    for (const radio of this._radios()) radio.syncGroup(applyDefault)
  }

  private _buildDom() {
    const wrapper = document.createElement('div')
    wrapper.className = 'radio-group'
    wrapper.setAttribute('role', 'radiogroup')
    wrapper.append(...this.childNodes)

    wrapper.addEventListener('change', (e) => {
      const target = e.target as HTMLInputElement
      if (target.type === 'radio' && target.checked) {
        this.dispatchEvent(new CustomEvent('um-change', {
          detail: { value: target.value },
          bubbles: true,
          composed: true,
        }))
      }
    })

    this._wrapper = wrapper
    this.appendChild(wrapper)
    this._patch()
    // Radios upgraded before the group only need the group default when one is declared.
    this._syncRadios(this.hasAttribute('value'))
  }

  private _patch() {
    const wrapper = this._wrapper!

    const orientation = this.getAttribute('orientation')
    const isDisabled = this.hasAttribute('disabled')
    const isRequired = this.hasAttribute('required')

    if (orientation) { wrapper.dataset.orientation = orientation } else { delete wrapper.dataset.orientation }
    if (isDisabled) { wrapper.dataset.disabled = 'true' } else { delete wrapper.dataset.disabled }
    wrapper.setAttribute('aria-orientation', orientation === 'horizontal' ? 'horizontal' : 'vertical')
    if (isDisabled) wrapper.setAttribute('aria-disabled', 'true')
    else wrapper.removeAttribute('aria-disabled')
    if (isRequired) wrapper.setAttribute('aria-required', 'true')
    else wrapper.removeAttribute('aria-required')
  }
}
