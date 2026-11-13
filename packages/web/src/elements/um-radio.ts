import { accessibilityAttributes, syncAriaAttributes } from '@umstack/core'
import '@umstack/core/css/radio'

export class UmRadio extends HTMLElement {
  static observedAttributes = [...accessibilityAttributes,
    'color', 'size', 'name', 'value', 'checked', 'disabled', 'required', 'description',
  ]

  private _label: HTMLLabelElement | null = null
  private _input: HTMLInputElement | null = null
  private _descEl: HTMLSpanElement | null = null

  get checked(): boolean { return this._input?.checked ?? this.hasAttribute('checked') }
  set checked(value: boolean) { if (this._input) this._input.checked = value; else this.toggleAttribute('checked', value) }
  get defaultChecked(): boolean { return this._defaultChecked() }

  connectedCallback() {
    if (!this._input) this._buildDom()
    else this._patch()
    syncAriaAttributes(this, this.querySelector('input[type="radio"]'))
  }

  attributeChangedCallback(name: string) {
    if (!this._input) return
    this._patch()
    // A changed checked/value attribute is both the new reset default and the live state.
    if (name === 'checked' || name === 'value') this._applyDefault()
    syncAriaAttributes(this, this.querySelector('input[type="radio"]'))
  }

  /**
   * @internal Reapply inherited group state without replacing the native input or label content.
   * `applyDefault` also moves the live selection to the (group or own) default.
   */
  syncGroup(applyDefault = false) {
    if (!this._input) return
    this._patch()
    if (applyDefault) this._input.checked = this._defaultChecked()
  }

  private get _group(): HTMLElement | null {
    return this.closest('um-radio-group')
  }

  /** Group value wins over the child's own checked attribute when the group declares one. */
  private _defaultChecked(): boolean {
    const groupValue = this._group?.getAttribute('value')
    if (groupValue != null) return (this.getAttribute('value') ?? 'on') === groupValue
    return this.hasAttribute('checked')
  }

  private _applyDefault() {
    const isDefault = this._defaultChecked()
    // Inside a valued group, only the newly matching radio claims the selection.
    if (isDefault || !this._group?.hasAttribute('value')) this._input!.checked = isDefault
  }

  private _buildDom() {
    const label = document.createElement('label')
    label.className = 'radio'

    const input = document.createElement('input')
    input.className = 'radio-input'
    input.type = 'radio'
    this._input = input
    label.appendChild(input)

    const labelWrapper = document.createElement('span')
    labelWrapper.className = 'radio-label-wrapper'

    const labelSpan = document.createElement('span')
    labelSpan.className = 'radio-label'
    labelSpan.append(...this.childNodes)
    labelWrapper.appendChild(labelSpan)

    const descSpan = document.createElement('span')
    descSpan.className = 'radio-description'
    this._descEl = descSpan
    labelWrapper.appendChild(descSpan)

    label.appendChild(labelWrapper)

    this._label = label
    this.replaceChildren(label)
    this._patch()
    input.checked = this._defaultChecked()
  }

  private _patch() {
    const label = this._label!
    const input = this._input!
    const group = this._group

    const resolvedColor = this.getAttribute('color') || group?.getAttribute('color')
    const resolvedSize = this.getAttribute('size') || group?.getAttribute('size')
    const resolvedName = group?.getAttribute('name') || this.getAttribute('name')
    const value = this.getAttribute('value')
    const resolvedDisabled = this.hasAttribute('disabled') || Boolean(group?.hasAttribute('disabled'))
    const resolvedRequired = this.hasAttribute('required') || Boolean(group?.hasAttribute('required'))
    const description = this.getAttribute('description')

    if (resolvedColor) { label.dataset.color = resolvedColor } else { delete label.dataset.color }
    if (resolvedSize) { label.dataset.size = resolvedSize } else { delete label.dataset.size }

    if (resolvedName) { input.name = resolvedName } else { input.removeAttribute('name') }
    if (value !== null) { input.value = value } else { input.removeAttribute('value') }
    // Only touch the default when it changes so a user selection elsewhere in the group is not reverted.
    const isDefault = this._defaultChecked()
    if (input.defaultChecked !== isDefault) input.defaultChecked = isDefault
    input.disabled = resolvedDisabled
    input.required = resolvedRequired

    const descEl = this._descEl!
    descEl.textContent = description ?? ''
    descEl.style.display = description ? '' : 'none'
  }
}
