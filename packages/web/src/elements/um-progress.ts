import '@umstack/core/css/progress'

export class UmProgress extends HTMLElement {
  static observedAttributes = [
    'value', 'min', 'max', 'color', 'size', 'radius',
    'label', 'show-value-label', 'value-label',
    'striped', 'indeterminate', 'disable-animation',
  ]

  private _el: HTMLDivElement | null = null

  connectedCallback() {
    this._buildDom()
  }

  attributeChangedCallback() {
    if (!this.isConnected || !this._el) return
    this._buildDom()
  }

  private _buildDom() {
    const el = document.createElement('div')
    el.className = 'progress'

    const value = Number(this.getAttribute('value') ?? 0)
    const min = Number(this.getAttribute('min') ?? 0)
    const max = Number(this.getAttribute('max') ?? 100)
    const safeRange = max - min || 1
    const pct = Math.min(100, Math.max(0, ((value - min) / safeRange) * 100))

    const color = this.getAttribute('color')
    const size = this.getAttribute('size')
    const radius = this.getAttribute('radius')
    const label = this.getAttribute('label')
    const valueLabel = this.getAttribute('value-label')
    const showValueLabel = this.hasAttribute('show-value-label')
    const striped = this.hasAttribute('striped')
    const indeterminate = this.hasAttribute('indeterminate')
    const disableAnimation = this.hasAttribute('disable-animation')

    el.setAttribute('role', 'progressbar')
    if (!indeterminate) {
      el.setAttribute('aria-valuenow', String(value))
    }
    el.setAttribute('aria-valuemin', String(min))
    el.setAttribute('aria-valuemax', String(max))
    if (label) {
      el.setAttribute('aria-label', label)
    }

    const displayValue = valueLabel || `${Math.round(pct)}%`
    if (!indeterminate) {
      el.setAttribute('aria-valuetext', displayValue)
    }

    if (color) el.dataset.color = color
    if (size) el.dataset.size = size
    if (radius) el.dataset.radius = radius
    if (striped) el.dataset.striped = ''
    if (indeterminate) el.dataset.indeterminate = ''
    if (disableAnimation) el.dataset.disableAnimation = ''

    if (label || showValueLabel) {
      const wrapper = document.createElement('div')
      wrapper.className = 'progress-label-wrapper'

      if (label) {
        const labelEl = document.createElement('span')
        labelEl.className = 'progress-label'
        labelEl.textContent = label
        wrapper.appendChild(labelEl)
      }

      if (showValueLabel) {
        const valueEl = document.createElement('span')
        valueEl.className = 'progress-value'
        valueEl.textContent = displayValue
        wrapper.appendChild(valueEl)
      }

      el.appendChild(wrapper)
    }

    const track = document.createElement('div')
    track.className = 'progress-track'

    const indicator = document.createElement('div')
    indicator.className = 'progress-indicator'
    if (!indeterminate) {
      indicator.style.setProperty('--progress-value', `${pct}%`)
    }
    track.appendChild(indicator)
    el.appendChild(track)

    this._el = el
    this.replaceChildren(el)
  }
}
