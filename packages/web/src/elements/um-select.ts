import '@umstack/core/css/select'
import { accessibilityAttributes, mergeAriaIds, NativeSelectController } from '@umstack/core'
import type { SelectOption } from '@umstack/core'

let selectCounter = 0

export class UmSelect extends HTMLElement {
  static observedAttributes = [...accessibilityAttributes,
    'variant', 'color', 'size', 'radius', 'label-placement', 'name', 'value',
    'placeholder', 'label', 'description', 'error-message', 'disabled', 'required',
    'clearable', 'options',
  ]

  private readonly fieldId = `um-select-${selectCounter++}`
  private wrapper?: HTMLDivElement
  private field?: HTMLSelectElement
  private labelElement?: HTMLLabelElement
  private helper?: HTMLDivElement
  private clearButton?: HTMLButtonElement
  private options: SelectOption[] = []
  private controller?: NativeSelectController
  private dispose?: () => void

  connectedCallback() {
    this.parseOptions()
    this.controller ??= new NativeSelectController({
      defaultValue: this.getAttribute('value') ?? '',
      getValue: () => undefined,
      getOptions: () => this.options,
      isDisabled: () => this.hasAttribute('disabled'),
      onUpdate: () => this.sync(),
      onSelectionChange: (value, label) => this.dispatchEvent(new CustomEvent('um-selection-change', {
        detail: { value, label }, bubbles: true, composed: true,
      })),
    })
    if (!this.wrapper) this.build()
    this.sync()
    this.dispose = this.controller.connect(this.field!)
  }

  disconnectedCallback() {
    this.dispose?.()
    this.dispose = undefined
  }

  attributeChangedCallback(name: string) {
    if (!this.isConnected || !this.controller) return
    if (name === 'options') this.parseOptions()
    if (name === 'value') this.controller.setValue(this.getAttribute('value') ?? '')
    this.sync()
  }

  private parseOptions() {
    try {
      const value: unknown = JSON.parse(this.getAttribute('options') ?? '[]')
      this.options = Array.isArray(value) ? value.filter((option): option is SelectOption =>
        option != null && typeof option.value === 'string' && typeof option.label === 'string') : []
    } catch { this.options = [] }
  }

  private build() {
    const wrapper = this.wrapper = document.createElement('div')
    wrapper.className = 'select-wrapper'
    const main = document.createElement('div')
    main.className = 'select-main-wrapper'
    const fieldWrapper = document.createElement('div')
    fieldWrapper.className = 'select-field-wrapper'
    const row = document.createElement('div')
    row.className = 'select-control-row'
    const field = this.field = document.createElement('select')
    field.className = 'select-native'
    field.id = this.fieldId
    const label = this.labelElement = document.createElement('label')
    label.className = 'select-label'
    label.htmlFor = this.fieldId
    const clear = this.clearButton = document.createElement('button')
    clear.type = 'button'
    clear.className = 'select-clear-btn'
    clear.setAttribute('aria-label', 'Clear selection')
    clear.textContent = '×'
    clear.addEventListener('click', () => this.controller?.clear())
    const helper = this.helper = document.createElement('div')
    helper.id = `${this.fieldId}-helper`
    helper.className = 'select-helper'
    row.append(field, clear)
    fieldWrapper.append(row)
    main.append(fieldWrapper, helper)
    wrapper.append(label, main)
    this.replaceChildren(wrapper)
  }

  private sync() {
    if (!this.field || !this.wrapper || !this.controller) return
    const field = this.field
    const value = this.controller.value
    const placeholder = this.getAttribute('placeholder') ?? ''
    // Keep the select node stable so attribute updates preserve native focus.
    const desired = [{ value: '', label: placeholder }, ...this.options.filter(option => option.value !== '')]
    if (value && !desired.some(option => option.value === value)) desired.push({ value, label: '' })
    desired.forEach((option, index) => {
      const node = field.options[index] ?? field.appendChild(document.createElement('option'))
      node.value = option.value
      node.textContent = option.label
      node.disabled = Boolean('disabled' in option && option.disabled)
      node.hidden = Boolean(value && option.value === value && !this.options.some(item => item.value === value))
    })
    while (field.options.length > desired.length) field.remove(field.options.length - 1)
    field.value = value
    field.disabled = this.hasAttribute('disabled')
    field.required = this.hasAttribute('required')
    if (this.hasAttribute('name')) field.name = this.getAttribute('name')!
    else field.removeAttribute('name')
    for (const name of ['variant', 'color', 'size', 'radius', 'label-placement']) {
      if (this.hasAttribute(name)) this.wrapper.setAttribute(`data-${name}`, this.getAttribute(name)!)
      else this.wrapper.removeAttribute(`data-${name}`)
    }
    for (const name of ['disabled', 'required']) {
      if (this.hasAttribute(name)) this.wrapper.setAttribute(`data-${name}`, 'true')
      else this.wrapper.removeAttribute(`data-${name}`)
    }
    if (value) this.wrapper.dataset.hasValue = 'true'
    else delete this.wrapper.dataset.hasValue
    const error = this.getAttribute('error-message') ?? ''
    if (error) { this.wrapper.dataset.invalid = 'true'; field.setAttribute('aria-invalid', 'true') }
    else { delete this.wrapper.dataset.invalid; field.removeAttribute('aria-invalid') }
    const label = this.getAttribute('label') ?? ''
    this.labelElement!.textContent = label
    this.labelElement!.hidden = !label
    const fieldWrapper = field.closest('.select-field-wrapper')!
    const labelParent = this.getAttribute('label-placement') === 'inside' ? fieldWrapper : this.wrapper
    if (this.labelElement!.parentElement !== labelParent) labelParent.prepend(this.labelElement!)
    const help = error || this.getAttribute('description') || ''
    this.helper!.textContent = help
    this.helper!.hidden = !help
    this.helper!.className = `select-helper ${error ? 'select-error' : 'select-description'}`
    const namesAndDescriptions = {
      'aria-label': this.getAttribute('aria-label') ?? (label ? null : placeholder || null),
      'aria-labelledby': this.getAttribute('aria-labelledby'),
      'aria-describedby': mergeAriaIds(help ? this.helper!.id : null, this.getAttribute('aria-describedby')),
    }
    for (const [name, reference] of Object.entries(namesAndDescriptions)) {
      if (reference == null) field.removeAttribute(name)
      else field.setAttribute(name, reference)
    }
    this.clearButton!.hidden = !this.hasAttribute('clearable') || field.disabled
    this.clearButton!.disabled = field.disabled
  }
}
