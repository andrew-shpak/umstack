import '@umstack/core/css/tooltip'

let tooltipCounter = 0

function getPlacementSide(placement: string): string {
  if (placement.startsWith('top')) return 'top'
  if (placement.startsWith('bottom')) return 'bottom'
  if (placement.startsWith('left')) return 'left'
  return 'right'
}

export class UmTooltip extends HTMLElement {
  static observedAttributes = [
    'content', 'color', 'radius', 'placement', 'delay', 'close-delay',
    'show-arrow', 'is-disabled', 'disable-animation',
  ]

  private _tooltipEl: HTMLElement | null = null
  private _triggerEl: HTMLElement | null = null
  private _showTimeout: ReturnType<typeof setTimeout> | undefined
  private _hideTimeout: ReturnType<typeof setTimeout> | undefined
  private _id: string
  private _anchorName: string

  constructor() {
    super()
    const count = tooltipCounter++
    this._id = `um-tooltip-${count}`
    this._anchorName = `--um-tooltip-anchor-${count}`
  }

  connectedCallback() {
    this._render()
  }

  disconnectedCallback() {
    this._clearTimeouts()
  }

  attributeChangedCallback() {
    if (!this.isConnected) return
    this._render()
  }

  private _clearTimeouts() {
    if (this._showTimeout) {
      clearTimeout(this._showTimeout)
      this._showTimeout = undefined
    }
    if (this._hideTimeout) {
      clearTimeout(this._hideTimeout)
      this._hideTimeout = undefined
    }
  }

  private _showTooltip(delayMs: number) {
    if (this.hasAttribute('is-disabled')) return
    this._clearTimeouts()
    this._showTimeout = setTimeout(() => {
      if (!this._tooltipEl) return
      try {
        if (!this._tooltipEl.matches(':popover-open')) {
          this._tooltipEl.showPopover()
        }
      } catch { /* popover API not supported */ }
      this._tooltipEl.setAttribute('data-open', '')
      this._triggerEl?.setAttribute('data-open', '')
      this._showTimeout = undefined
    }, delayMs)
  }

  private _hideTooltip(delayMs: number) {
    this._clearTimeouts()
    this._hideTimeout = setTimeout(() => {
      if (!this._tooltipEl) return
      try {
        if (this._tooltipEl.matches(':popover-open')) {
          this._tooltipEl.hidePopover()
        }
      } catch { /* popover API not supported */ }
      this._tooltipEl.removeAttribute('data-open')
      this._triggerEl?.removeAttribute('data-open')
      this._hideTimeout = undefined
    }, delayMs)
  }

  private _render() {
    const content = this.getAttribute('content') || ''
    const color = this.getAttribute('color')
    const radius = this.getAttribute('radius') || 'sm'
    const placement = this.getAttribute('placement') || 'top'
    const delay = parseInt(this.getAttribute('delay') || '0', 10)
    const closeDelay = parseInt(this.getAttribute('close-delay') || '0', 10)
    const showArrow = this.hasAttribute('show-arrow')
    const isDisabled = this.hasAttribute('is-disabled')
    const disableAnimation = this.hasAttribute('disable-animation')
    const side = getPlacementSide(placement)
    const offset = showArrow ? 7 : 3

    const existingChildren = Array.from(this.childNodes).filter(
      (n) => !(n instanceof HTMLElement && (n.classList.contains('tooltip') || n.classList.contains('tooltip-trigger')))
    )

    // Trigger
    const trigger = document.createElement('span')
    trigger.className = 'tooltip-trigger'
    trigger.style.cssText = `anchor-name: ${this._anchorName}`
    if (!isDisabled) {
      trigger.setAttribute('aria-describedby', this._id)
    }
    if (isDisabled) trigger.dataset.disabled = ''

    trigger.addEventListener('pointerenter', () => this._showTooltip(delay))
    trigger.addEventListener('pointerleave', () => this._hideTooltip(closeDelay))
    trigger.addEventListener('focusin', () => this._showTooltip(delay))
    trigger.addEventListener('focusout', () => {
      requestAnimationFrame(() => {
        if (!trigger.contains(document.activeElement)) {
          this._hideTooltip(closeDelay)
        }
      })
    })
    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this._hideTooltip(0)
    })

    for (const child of existingChildren) {
      trigger.appendChild(child)
    }
    this._triggerEl = trigger

    // Tooltip
    const tooltip = document.createElement('div')
    tooltip.id = this._id
    tooltip.className = 'tooltip'
    tooltip.setAttribute('popover', 'manual')
    tooltip.dataset.placement = placement
    tooltip.dataset.side = side
    tooltip.dataset.radius = radius
    tooltip.style.cssText = `position-anchor: ${this._anchorName}; --tooltip-offset: ${offset}px`

    if (!isDisabled) {
      tooltip.setAttribute('role', 'tooltip')
    } else {
      tooltip.setAttribute('aria-hidden', 'true')
      tooltip.dataset.disabled = ''
    }

    if (color) tooltip.dataset.color = color
    if (disableAnimation) tooltip.dataset.disableAnimation = ''
    if (showArrow) tooltip.dataset.showArrow = ''

    if (showArrow) {
      const arrow = document.createElement('span')
      arrow.className = 'tooltip-arrow'
      arrow.setAttribute('aria-hidden', 'true')
      tooltip.appendChild(arrow)
    }

    const contentEl = document.createElement('div')
    contentEl.className = 'tooltip-content'
    contentEl.textContent = content
    tooltip.appendChild(contentEl)

    this._tooltipEl = tooltip
    this.replaceChildren(trigger, tooltip)
  }
}
