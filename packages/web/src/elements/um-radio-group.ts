import '@umstack/core/css/radio'

export class UmRadioGroup extends HTMLElement {
  static observedAttributes = ['orientation', 'disabled', 'name', 'value', 'color', 'size', 'required']

  private _wrapper: HTMLDivElement | null = null

  connectedCallback() {
    this._buildDom()
  }

  attributeChangedCallback() {
    if (!this.isConnected || !this._wrapper) return
    this._patch()
  }

  private _buildDom() {
    const wrapper = document.createElement('div')
    wrapper.className = 'radio-group'
    wrapper.setAttribute('role', 'radiogroup')

    // Move children into wrapper
    while (this.firstChild) {
      wrapper.appendChild(this.firstChild)
    }

    this._wrapper = wrapper
    this.appendChild(wrapper)

    // Listen for change events from child radio inputs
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

    this._patch()
  }

  private _patch() {
    const wrapper = this._wrapper!

    const orientation = this.getAttribute('orientation')
    const isDisabled = this.hasAttribute('disabled')

    if (orientation) { wrapper.dataset.orientation = orientation } else { delete wrapper.dataset.orientation }
    if (isDisabled) { wrapper.dataset.disabled = 'true' } else { delete wrapper.dataset.disabled }
  }
}
