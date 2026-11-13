import { accessibilityAttributes, syncAriaAttributes } from '@umstack/core'
import '@umstack/core/css/form'

export class UmForm extends HTMLElement {
  static observedAttributes = [...accessibilityAttributes, 'validation-behavior', 'inline', 'action', 'method', 'enctype', 'target', 'autocomplete']
  private _form: HTMLFormElement | null = null

  get form(): HTMLFormElement | null { return this._form }

  connectedCallback() {
    if (!this._form) {
      const form = document.createElement('form')
      form.className = 'form'
      form.append(...this.childNodes)
      form.addEventListener('submit', (event) => {
        const submitter = (event as SubmitEvent).submitter
        const allowed = this.dispatchEvent(new CustomEvent('um-submit', {
          detail: { event, data: new FormData(form, submitter) },
          bubbles: true,
          composed: true,
          cancelable: true,
        }))
        if (!allowed) event.preventDefault()
      })
      this._form = form
      this.replaceChildren(form)
    }
    this._patch()
    syncAriaAttributes(this, this.querySelector('form'))
  }

  attributeChangedCallback() {
    if (this._form) this._patch()
    syncAriaAttributes(this, this.querySelector('form'))
  }

  private _patch() {
    const form = this._form!
    form.noValidate = this.getAttribute('validation-behavior') === 'aria'
    if (this.hasAttribute('inline')) form.dataset.inline = 'true'
    else delete form.dataset.inline
    for (const name of ['action', 'method', 'enctype', 'target', 'autocomplete']) {
      const value = this.getAttribute(name)
      if (value === null) form.removeAttribute(name)
      else form.setAttribute(name, value)
    }
  }
}
