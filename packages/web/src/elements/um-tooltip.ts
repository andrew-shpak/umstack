import { describeTooltipTrigger } from '@umstack/core'
import '@umstack/core/css/tooltip'

let tooltipCounter = 0

function getPlacementSide(placement: string): string {
  if (placement.startsWith('top')) return 'top'
  if (placement.startsWith('bottom')) return 'bottom'
  if (placement.startsWith('left')) return 'left'
  return 'right'
}

function readDelay(value: string | null): number {
  const parsed = Number.parseInt(value ?? '', 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0
}

export class UmTooltip extends HTMLElement {
  static observedAttributes = [
    'content', 'color', 'radius', 'placement', 'delay', 'close-delay',
    'show-arrow', 'is-disabled', 'disable-animation',
  ]

  private _tooltipEl: HTMLElement | null = null
  private _triggerEl: HTMLElement | null = null
  private _contentEl: HTMLElement | null = null
  private _showTimeout: ReturnType<typeof setTimeout> | undefined
  private _hideTimeout: ReturnType<typeof setTimeout> | undefined
  private _focusFrame: number | undefined
  private _escape: AbortController | null = null
  private _describe: (() => void) | undefined
  private _hovered = false
  private _id: string
  private _anchorName: string

  constructor() {
    super()
    const count = tooltipCounter++
    this._id = `um-tooltip-${count}`
    this._anchorName = `--um-tooltip-anchor-${count}`
  }

  connectedCallback() {
    if (!this._tooltipEl) this._build()
    this._patch()
  }

  disconnectedCallback() {
    this._describe?.()
    this._describe = undefined
    this._hovered = false
    this._clearTimers()
    this._close()
  }

  attributeChangedCallback() {
    if (!this._tooltipEl) return
    this._patch()
  }

  private get _disabled() { return this.hasAttribute('is-disabled') }

  private _clearTimers() {
    if (this._showTimeout !== undefined) clearTimeout(this._showTimeout)
    if (this._hideTimeout !== undefined) clearTimeout(this._hideTimeout)
    if (this._focusFrame !== undefined) cancelAnimationFrame(this._focusFrame)
    this._showTimeout = this._hideTimeout = this._focusFrame = undefined
  }

  private _scheduleShow() {
    if (this._disabled) return
    this._clearTimers()
    this._showTimeout = setTimeout(() => {
      this._showTimeout = undefined
      // Re-check: the tooltip may have been disabled or removed while pending.
      if (this._disabled || !this.isConnected) return
      this._open()
    }, readDelay(this.getAttribute('delay')))
  }

  private _scheduleHide(delayMs = readDelay(this.getAttribute('close-delay'))) {
    this._clearTimers()
    this._hideTimeout = setTimeout(() => {
      this._hideTimeout = undefined
      this._close()
    }, delayMs)
  }

  private _open() {
    const tooltip = this._tooltipEl!
    try {
      if (!tooltip.matches(':popover-open')) tooltip.showPopover()
    } catch { /* popover API not supported */ }
    tooltip.setAttribute('data-open', '')
    this._triggerEl!.setAttribute('data-open', '')
    if (!this._escape) {
      // Dismissible without moving pointer or focus (WCAG 1.4.13).
      this._escape = new AbortController()
      this.ownerDocument.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') this._scheduleHide(0)
      }, { signal: this._escape.signal })
    }
  }

  private _close() {
    const tooltip = this._tooltipEl
    if (!tooltip) return
    try {
      if (tooltip.matches(':popover-open')) tooltip.hidePopover()
    } catch { /* popover API not supported */ }
    tooltip.removeAttribute('data-open')
    this._triggerEl!.removeAttribute('data-open')
    this._escape?.abort()
    this._escape = null
  }

  /** Captures authored children once; every child is trigger content. */
  private _build() {
    const trigger = document.createElement('span')
    trigger.className = 'tooltip-trigger'
    trigger.append(...Array.from(this.childNodes))
    trigger.addEventListener('pointerenter', () => {
      this._hovered = !this._disabled
      this._scheduleShow()
    })
    trigger.addEventListener('pointerleave', () => {
      this._hovered = false
      if (this._disabled) return
      if (!trigger.contains(document.activeElement)) this._scheduleHide()
      else if (this._showTimeout !== undefined) this._clearTimers()
    })
    trigger.addEventListener('focusin', () => this._scheduleShow())
    trigger.addEventListener('focusout', () => {
      if (this._disabled) return
      if (this._focusFrame !== undefined) cancelAnimationFrame(this._focusFrame)
      this._focusFrame = requestAnimationFrame(() => {
        this._focusFrame = undefined
        if (!this._hovered && !trigger.contains(document.activeElement)) this._scheduleHide()
      })
    })
    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this._scheduleHide(0)
    })

    const tooltip = document.createElement('div')
    tooltip.id = this._id
    tooltip.className = 'tooltip'
    tooltip.setAttribute('popover', 'manual')
    const content = document.createElement('div')
    content.className = 'tooltip-content'
    tooltip.append(content)

    this._triggerEl = trigger
    this._tooltipEl = tooltip
    this._contentEl = content
    this.replaceChildren(trigger, tooltip)
  }

  /** Applies attributes in place so trigger descendants and focus survive. */
  private _patch() {
    const trigger = this._triggerEl!
    const tooltip = this._tooltipEl!
    const placement = this.getAttribute('placement') || 'top'
    const showArrow = this.hasAttribute('show-arrow')
    const disabled = this._disabled

    this._describe?.()
    this._describe = disabled ? undefined : describeTooltipTrigger(trigger, this._id)

    trigger.style.setProperty('anchor-name', this._anchorName)
    trigger.toggleAttribute('data-disabled', disabled)
    if (disabled) trigger.removeAttribute('aria-describedby')
    else trigger.setAttribute('aria-describedby', this._id)

    tooltip.dataset.placement = placement
    tooltip.dataset.side = getPlacementSide(placement)
    tooltip.dataset.radius = this.getAttribute('radius') || 'sm'
    const color = this.getAttribute('color')
    if (color) tooltip.dataset.color = color
    else delete tooltip.dataset.color
    tooltip.toggleAttribute('data-disable-animation', this.hasAttribute('disable-animation'))
    tooltip.toggleAttribute('data-show-arrow', showArrow)
    tooltip.toggleAttribute('data-disabled', disabled)
    tooltip.style.setProperty('position-anchor', this._anchorName)
    tooltip.style.setProperty('--tooltip-offset', `${showArrow ? 7 : 3}px`)
    if (disabled) {
      tooltip.removeAttribute('role')
      tooltip.setAttribute('aria-hidden', 'true')
    } else {
      tooltip.setAttribute('role', 'tooltip')
      tooltip.removeAttribute('aria-hidden')
    }

    let arrow = tooltip.querySelector(':scope > .tooltip-arrow')
    if (showArrow && !arrow) {
      arrow = document.createElement('span')
      arrow.className = 'tooltip-arrow'
      arrow.setAttribute('aria-hidden', 'true')
      tooltip.prepend(arrow)
    } else if (!showArrow) {
      arrow?.remove()
    }

    const content = this.getAttribute('content') || ''
    if (this._contentEl!.textContent !== content) this._contentEl!.textContent = content

    if (disabled) {
      this._hovered = false
      this._clearTimers()
      this._close()
    }
  }
}
