import '@umstack/core/css/radio'

export class UmRadio extends HTMLElement {
  static observedAttributes = [
    'color', 'size', 'name', 'value', 'checked', 'disabled', 'required', 'description',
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
    label.className = 'radio'

    // Input
    const input = document.createElement('input')
    input.className = 'radio-input'
    input.type = 'radio'
    this._input = input
    label.appendChild(input)

    // Label wrapper
    const labelWrapper = document.createElement('span')
    labelWrapper.className = 'radio-label-wrapper'

    const labelSpan = document.createElement('span')
    labelSpan.className = 'radio-label'
    const textContent = this.textContent?.trim()
    if (textContent) {
      labelSpan.textContent = textContent
    }
    labelWrapper.appendChild(labelSpan)

    // Description
    const descSpan = document.createElement('span')
    descSpan.className = 'radio-description'
    labelWrapper.appendChild(descSpan)

    label.appendChild(labelWrapper)

    this._label = label
    this.replaceChildren(label)
    this._patch()
  }

  private _patch() {
    const label = this._label!
    const input = this._input!

    const color = this.getAttribute('color')
    const size = this.getAttribute('size')
    const name = this.getAttribute('name')
    const value = this.getAttribute('value')
    const isChecked = this.hasAttribute('checked')
    const isDisabled = this.hasAttribute('disabled')
    const isRequired = this.hasAttribute('required')
    const description = this.getAttribute('description')

    // Inherit attrs from parent radio-group
    const group = this.closest('um-radio-group')
    const groupName = group?.getAttribute('name')
    const groupColor = group?.getAttribute('color')
    const groupSize = group?.getAttribute('size')
    const groupDisabled = group?.hasAttribute('disabled')
    const groupRequired = group?.hasAttribute('required')

    const resolvedColor = color || groupColor
    const resolvedSize = size || groupSize
    const resolvedName = name || groupName
    const resolvedDisabled = isDisabled || groupDisabled
    const resolvedRequired = isRequired || groupRequired

    if (resolvedColor) { label.dataset.color = resolvedColor } else { delete label.dataset.color }
    if (resolvedSize) { label.dataset.size = resolvedSize } else { delete label.dataset.size }

    if (resolvedName) { input.name = resolvedName } else { input.removeAttribute('name') }
    if (value) { input.value = value } else { input.removeAttribute('value') }
    input.checked = isChecked
    input.disabled = Boolean(resolvedDisabled)
    input.required = Boolean(resolvedRequired)

    // Description
    const descEl = label.querySelector('.radio-description') as HTMLSpanElement
    if (description) {
      descEl.textContent = description
      descEl.style.display = ''
    } else {
      descEl.textContent = ''
      descEl.style.display = 'none'
    }
  }
}
