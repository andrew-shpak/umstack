import '@umstack/core/css/checkbox'

export class UmCheckbox extends HTMLElement {
  static observedAttributes = [
    'color', 'size', 'radius', 'line-through', 'disable-animation',
    'name', 'value', 'checked', 'indeterminate', 'disabled', 'readonly', 'required',
  ]

  private _label: HTMLLabelElement | null = null
  private _input: HTMLInputElement | null = null

  connectedCallback() {
    this._buildDom()
  }

  attributeChangedCallback() {
    if (!this.isConnected || !this._input) return
    this._patch()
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
    this._input = input

    input.addEventListener('change', () => {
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
    // Move text content from host
    const textContent = this.textContent?.trim()
    if (textContent) {
      labelSpan.textContent = textContent
    }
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
    const radius = this.getAttribute('radius')
    const lineThrough = this.hasAttribute('line-through')
    const disableAnimation = this.hasAttribute('disable-animation')
    const name = this.getAttribute('name')
    const value = this.getAttribute('value')
    const isChecked = this.hasAttribute('checked')
    const isIndeterminate = this.hasAttribute('indeterminate')
    const isDisabled = this.hasAttribute('disabled')
    const isReadonly = this.hasAttribute('readonly')
    const isRequired = this.hasAttribute('required')

    if (color) { label.dataset.color = color } else { delete label.dataset.color }
    if (size) { label.dataset.size = size } else { delete label.dataset.size }
    if (radius) { label.dataset.radius = radius } else { delete label.dataset.radius }
    if (lineThrough) { label.dataset.lineThrough = '' } else { delete label.dataset.lineThrough }
    if (disableAnimation) { label.dataset.disableAnimation = '' } else { delete label.dataset.disableAnimation }

    if (name) { input.name = name } else { input.removeAttribute('name') }
    if (value) { input.value = value } else { input.removeAttribute('value') }
    input.checked = isChecked
    input.indeterminate = isIndeterminate
    input.disabled = isDisabled
    input.readOnly = isReadonly
    input.required = isRequired

    if (isIndeterminate) {
      input.setAttribute('aria-checked', 'mixed')
    } else {
      input.removeAttribute('aria-checked')
    }
  }
}
