import { accessibilityAttributes, syncAriaAttributes } from '@umstack/core'
import '@umstack/core/css/switch'

export class UmSwitch extends HTMLElement {
  static observedAttributes = [...accessibilityAttributes,
    'color', 'size', 'disable-animation',
    'name', 'value', 'checked', 'disabled', 'readonly', 'required',
  ]

  private _label: HTMLLabelElement | null = null
  private _input: HTMLInputElement | null = null

  get checked(): boolean { return this._input?.checked ?? this.hasAttribute('checked') }
  set checked(value: boolean) { if (this._input) this._input.checked = value; else this.toggleAttribute('checked', value) }
  get defaultChecked(): boolean { return this.hasAttribute('checked') }
  set defaultChecked(value: boolean) { this.toggleAttribute('checked', value) }

  connectedCallback() {
    if (!this._input) this._buildDom()
    else this._patch()
    syncAriaAttributes(this, this.querySelector('input[role="switch"]'))
  }

  attributeChangedCallback(name: string) {
    if (!this._input) return
    // A changed checked attribute is both the new reset default and the live state.
    if (name === 'checked') this._input.checked = this.defaultChecked
    this._patch()
    syncAriaAttributes(this, this.querySelector('input[role="switch"]'))
  }

  private _buildDom() {
    const label = document.createElement('label')
    label.className = 'switch'

    // Input (visually hidden but accessible)
    const input = document.createElement('input')
    input.className = 'switch-input'
    input.type = 'checkbox'
    input.setAttribute('role', 'switch')
    input.defaultChecked = this.defaultChecked
    input.checked = this.defaultChecked
    this._input = input

    // Readonly stays focusable and submits natively, so block the toggle instead of disabling.
    input.addEventListener('click', event => { if (input.readOnly) event.preventDefault() })
    input.addEventListener('change', () => {
      this.dispatchEvent(new CustomEvent('um-change', {
        detail: { checked: input.checked },
        bubbles: true,
        composed: true,
      }))
    })

    label.appendChild(input)

    // Switch wrapper (visual track)
    const wrapper = document.createElement('span')
    wrapper.className = 'switch-wrapper'
    wrapper.setAttribute('aria-hidden', 'true')

    // Thumb
    const thumb = document.createElement('span')
    thumb.className = 'switch-thumb'
    wrapper.appendChild(thumb)

    label.appendChild(wrapper)

    // Label text
    const labelSpan = document.createElement('span')
    labelSpan.className = 'switch-label'
    labelSpan.append(...this.childNodes)
    label.appendChild(labelSpan)

    this._label = label
    this.replaceChildren(label)
    this._patch()
  }

  private _patch() {
    const label = this._label!
    const input = this._input!

    const color = this.getAttribute('color')
    const size = this.getAttribute('size')
    const disableAnimation = this.hasAttribute('disable-animation')
    const name = this.getAttribute('name')
    const value = this.getAttribute('value')
    const isChecked = this.hasAttribute('checked')
    const isDisabled = this.hasAttribute('disabled')
    const isReadonly = this.hasAttribute('readonly')
    const isRequired = this.hasAttribute('required')

    if (color) { label.dataset.color = color } else { delete label.dataset.color }
    if (size) { label.dataset.size = size } else { delete label.dataset.size }
    if (isDisabled) { label.dataset.disabled = 'true' } else { delete label.dataset.disabled }
    if (isReadonly) { label.dataset.readonly = 'true' } else { delete label.dataset.readonly }
    if (disableAnimation) { label.dataset.disableAnimation = '' } else { delete label.dataset.disableAnimation }

    if (name) { input.name = name } else { input.removeAttribute('name') }
    input.value = value || 'on'
    input.defaultChecked = isChecked
    input.disabled = isDisabled
    input.readOnly = isReadonly
    input.required = isRequired && !isReadonly

    if (isReadonly) {
      input.setAttribute('aria-readonly', 'true')
    } else {
      input.removeAttribute('aria-readonly')
    }
  }
}
