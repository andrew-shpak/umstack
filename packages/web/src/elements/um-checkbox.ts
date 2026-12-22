import { accessibilityAttributes, syncAriaAttributes } from '@umstack/core'
import '@umstack/core/css/checkbox'
import type { UmCheckboxGroup } from './um-checkbox-group.js'

export class UmCheckbox extends HTMLElement {
  static observedAttributes = [...accessibilityAttributes,
    'color', 'size', 'radius', 'line-through', 'disable-animation',
    'name', 'value', 'checked', 'indeterminate', 'disabled', 'readonly', 'required',
  ]

  private _label: HTMLLabelElement | null = null
  private _input: HTMLInputElement | null = null
  private _checked: boolean | undefined

  get checked(): boolean { return this._input?.checked ?? this._checked ?? this.hasAttribute('checked') }
  set checked(value: boolean) { this._checked = value; if (this._input) this._input.checked = value }
  get defaultChecked(): boolean { return this.hasAttribute('checked') }
  set defaultChecked(value: boolean) { this.toggleAttribute('checked', value) }

  private get _group(): UmCheckboxGroup | null {
    const group = this.closest<UmCheckboxGroup>('um-checkbox-group')
    return group?.state ? group : null
  }

  connectedCallback() {
    if (!this._input) this._buildDom()
    else this._patch()
    syncAriaAttributes(this, this.querySelector('input[type="checkbox"]'))
  }

  attributeChangedCallback(name: string) {
    if (!this.isConnected || !this._input) return
    if (name === 'checked') {
      this._input.defaultChecked = this.defaultChecked
      this.checked = this.defaultChecked
    }
    this._patch()
    syncAriaAttributes(this, this.querySelector('input[type="checkbox"]'))
  }

  /** @internal Reapply group state without replacing the native input or label content. */
  syncGroup() {
    if (!this._input) return
    this._patch()
    syncAriaAttributes(this, this._input)
  }

  private _buildDom() {
    const label = document.createElement('label')
    label.className = 'checkbox'

    // Icon wrapper
    const iconWrapper = document.createElement('span')
    iconWrapper.className = 'checkbox-icon-wrapper'

    // Input
    const input = document.createElement('input')
    input.className = 'checkbox-input'
    input.type = 'checkbox'
    input.defaultChecked = this.defaultChecked
    input.checked = this._checked ?? this.defaultChecked
    this._input = input

    input.addEventListener('click', event => { if (input.readOnly) event.preventDefault() })
    input.addEventListener('change', () => {
      const group = this._group
      if (group) { group.select(input.value, input.checked); return }
      this._checked = input.checked
      this._patch()
      this.dispatchEvent(new CustomEvent('um-change', {
        detail: { checked: input.checked },
        bubbles: true,
        composed: true,
      }))
    })

    iconWrapper.appendChild(input)

    // Checkmark icon
    const iconSpan = document.createElement('span')
    iconSpan.className = 'checkbox-icon'
    iconSpan.setAttribute('aria-hidden', 'true')
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    svg.setAttribute('viewBox', '0 0 24 24')
    svg.setAttribute('width', '1em')
    svg.setAttribute('height', '1em')
    svg.setAttribute('fill', 'none')
    svg.setAttribute('stroke', 'currentColor')
    svg.setAttribute('stroke-width', '3')
    const polyline = document.createElementNS('http://www.w3.org/2000/svg', 'polyline')
    polyline.setAttribute('points', '4 12 10 18 20 6')
    svg.appendChild(polyline)
    iconSpan.appendChild(svg)
    iconWrapper.appendChild(iconSpan)

    label.appendChild(iconWrapper)

    // Label text
    const labelSpan = document.createElement('span')
    labelSpan.className = 'checkbox-label'
    labelSpan.append(...this.childNodes)
    label.appendChild(labelSpan)

    this._label = label
    this.replaceChildren(label)
    this._patch()
  }

  private _patch() {
    const label = this._label!
    const input = this._input!

    const group = this._group
    const color = this.getAttribute('color') ?? group?.getAttribute('color')
    const size = this.getAttribute('size') ?? group?.getAttribute('size')
    const radius = this.getAttribute('radius') ?? group?.getAttribute('radius')
    const lineThrough = this.hasAttribute('line-through') || group?.hasAttribute('line-through')
    const disableAnimation = this.hasAttribute('disable-animation') || group?.hasAttribute('disable-animation')
    const name = group?.getAttribute('name') ?? this.getAttribute('name')
    const value = this.getAttribute('value')
    const isIndeterminate = this.hasAttribute('indeterminate')
    const isDisabled = this.hasAttribute('disabled') || Boolean(group?.hasAttribute('disabled'))
    const isReadonly = this.hasAttribute('readonly') || Boolean(group?.hasAttribute('readonly'))
    const groupRequired = group?.hasAttribute('required') && group.state.value.length === 0 && group.validationBehavior === 'native'
    const isRequired = this.hasAttribute('required') || Boolean(groupRequired)

    if (color) { label.dataset.color = color } else { delete label.dataset.color }
    if (size) { label.dataset.size = size } else { delete label.dataset.size }
    if (radius) { label.dataset.radius = radius } else { delete label.dataset.radius }
    if (lineThrough) { label.dataset.lineThrough = '' } else { delete label.dataset.lineThrough }
    if (disableAnimation) { label.dataset.disableAnimation = '' } else { delete label.dataset.disableAnimation }

    if (name) { input.name = name } else { input.removeAttribute('name') }
    if (value !== null) { input.value = value } else { input.removeAttribute('value') }
    if (group) {
      input.defaultChecked = group.state.defaultValue.includes(input.value)
      input.checked = group.state.value.includes(input.value)
    }
    input.indeterminate = isIndeterminate
    input.disabled = isDisabled
    input.readOnly = isReadonly
    input.required = isRequired && !isReadonly
    input.setCustomValidity(group?.state.nativeError ?? '')
    if (group?.state.invalid) input.setAttribute('aria-invalid', 'true')
    else input.removeAttribute('aria-invalid')
    if (group?.helperId) input.setAttribute('aria-describedby', group.helperId)
    else input.removeAttribute('aria-describedby')
    if (isReadonly) input.setAttribute('aria-readonly', 'true')
    else input.removeAttribute('aria-readonly')
    if (group?.hasAttribute('required') && group.validationBehavior === 'aria') input.setAttribute('aria-required', 'true')
    else input.removeAttribute('aria-required')

    if (isIndeterminate) {
      input.setAttribute('aria-checked', 'mixed')
    } else {
      input.removeAttribute('aria-checked')
    }
  }
}
