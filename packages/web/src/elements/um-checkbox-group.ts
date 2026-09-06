import { CheckboxGroupState } from '@umstack/core'
import type { CheckboxGroupOptions, ValidationBehavior, ValidationState } from '@umstack/core'
import type { UmCheckbox } from './um-checkbox.js'
import '@umstack/core/css/checkbox-group'

let nextId = 0

export class UmCheckboxGroup extends HTMLElement {
  static observedAttributes = ['label', 'aria-label', 'description', 'error-message', 'validation-state',
    'validation-behavior', 'orientation', 'name', 'value', 'default-value', 'required', 'disabled',
    'readonly', 'color', 'size', 'radius', 'line-through', 'disable-animation']

  /** @internal Shared with descendant checkboxes. */
  readonly state = new CheckboxGroupState()
  private _fieldset: HTMLFieldSetElement | null = null
  private _legend: HTMLLegendElement | null = null
  private _helper: HTMLDivElement | null = null
  private _observer: MutationObserver | null = null
  private _lifecycle: AbortController | null = null
  private _validate: CheckboxGroupOptions['validate']
  private _pendingValue: readonly string[] | undefined
  private _id = `um-checkbox-group-${++nextId}`

  get value(): string[] { return this._fieldset ? this.state.value : [...(this._pendingValue ?? this._readValues('value') ?? this.defaultValue)] }
  set value(value: readonly string[]) {
    this._pendingValue = [...value]
    this.state.setValue(value)
    this._patch()
  }
  get defaultValue(): string[] { return this._readValues('default-value') ?? [] }
  set defaultValue(value: readonly string[]) { this.setAttribute('default-value', JSON.stringify(value)) }
  get validate() { return this._validate }
  set validate(value: CheckboxGroupOptions['validate']) { this._validate = value; this._patch() }

  /** @internal */
  get helperId(): string | undefined { return this._helper?.hidden === false ? this._helper.id : undefined }
  /** @internal */
  get validationBehavior(): ValidationBehavior {
    return (this.getAttribute('validation-behavior') as ValidationBehavior | null)
      ?? (this.closest('form')?.noValidate ? 'aria' : 'native')
  }

  connectedCallback() {
    if (!this._fieldset) {
      const fieldset = document.createElement('fieldset')
      fieldset.className = 'checkbox-group'
      const legend = document.createElement('legend')
      legend.className = 'checkbox-group-label'
      const options = document.createElement('div')
      options.className = 'checkbox-group-options'
      const helper = document.createElement('div')
      helper.className = 'checkbox-group-helper'
      helper.id = `${this._id}-helper`
      this._fieldset = fieldset
      this._legend = legend
      this._helper = helper
      options.append(...this.childNodes)
      fieldset.append(legend, options, helper)
      this.replaceChildren(fieldset)
      this._configure()
      const value = this._pendingValue ?? this._readValues('value')
      if (value !== undefined) this.state.setValue(value)
    }
    this._lifecycle?.abort()
    this._lifecycle = new AbortController()
    const { signal } = this._lifecycle
    this.addEventListener('invalid', (event) => {
      if (!(event.target instanceof HTMLInputElement) || event.target.closest('um-checkbox-group') !== this) return
      this.state.reportInvalid()
      this._patch()
    }, { capture: true, signal })
    const form = this.closest('form')
    form?.addEventListener('reset', (event) => {
      queueMicrotask(() => {
        if (event.defaultPrevented || signal.aborted) return
        this.state.reset()
        this._patch()
      })
    }, { signal })
    this._observer?.disconnect()
    this._observer = new MutationObserver(records => {
      const additions = [...this.childNodes].filter(node => node !== this._fieldset)
      if (additions.length) this._fieldset!.querySelector('.checkbox-group-options')!.append(...additions)
      if (records.some(record => record.type === 'attributes' || [...record.addedNodes, ...record.removedNodes]
        .some(node => node instanceof Element))) this._patch()
    })
    this._observer.observe(this, { childList: true, subtree: true })
    if (form) this._observer.observe(form, { attributes: true, attributeFilter: ['novalidate'] })
    this._patch()
  }

  disconnectedCallback() { this._observer?.disconnect(); this._lifecycle?.abort() }

  attributeChangedCallback(name: string) {
    if (name === 'value') {
      this._pendingValue = this._readValues('value') ?? []
      this.state.setValue(this._pendingValue)
    }
    this._patch()
  }

  /** @internal Called by the native checkbox change handler. */
  select(value: string, checked: boolean) {
    this._configure()
    const next = this.state.select(value, checked)
    this._patch()
    if (next) this.dispatchEvent(new CustomEvent('um-change', {
      detail: { value: next }, bubbles: true, composed: true,
    }))
  }

  private _readValues(name: string): string[] | undefined {
    const raw = this.getAttribute(name)
    if (raw === null) return
    try {
      const value: unknown = JSON.parse(raw)
      return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
    } catch { return [] }
  }

  private _configure() {
    this.state.update({
      defaultValue: this.defaultValue,
      required: this.hasAttribute('required'),
      disabled: this.hasAttribute('disabled'),
      readOnly: this.hasAttribute('readonly'),
      validationBehavior: this.validationBehavior,
      validationState: this.getAttribute('validation-state') as ValidationState | undefined,
      errorMessage: this.getAttribute('error-message') ?? undefined,
      validate: this._validate,
    })
  }

  private _patch() {
    if (!this._fieldset) return
    this._configure()
    const fieldset = this._fieldset
    fieldset.disabled = this.hasAttribute('disabled')
    fieldset.dataset.orientation = this.getAttribute('orientation') ?? 'vertical'
    fieldset.toggleAttribute('data-required', this.hasAttribute('required'))
    fieldset.toggleAttribute('data-invalid', this.state.invalid)
    const label = this.getAttribute('label') ?? ''
    this._legend!.textContent = label
    this._legend!.hidden = !label
    const ariaLabel = this.getAttribute('aria-label')
    if (ariaLabel) fieldset.setAttribute('aria-label', ariaLabel)
    else fieldset.removeAttribute('aria-label')
    const helper = this.state.invalid ? this.state.error : this.getAttribute('description') ?? ''
    this._helper!.textContent = helper
    this._helper!.hidden = !helper
    if (helper) fieldset.setAttribute('aria-describedby', this._helper!.id)
    else fieldset.removeAttribute('aria-describedby')
    if (this.state.invalid) fieldset.setAttribute('aria-invalid', 'true')
    else fieldset.removeAttribute('aria-invalid')
    for (const checkbox of this.querySelectorAll<UmCheckbox>('um-checkbox')) {
      if (checkbox.closest('um-checkbox-group') === this) checkbox.syncGroup?.()
    }
  }
}
