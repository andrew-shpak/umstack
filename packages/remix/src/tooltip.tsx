import { on, ref } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { TooltipPlacement, TooltipColor, Radius } from '@umstack/core'
import '@umstack/core/css/tooltip'

export interface TooltipSetup {
  color?: TooltipColor
  radius?: Radius
  placement?: TooltipPlacement
  delay?: number
  closeDelay?: number
  showArrow?: boolean
  disableAnimation?: boolean
}

export interface TooltipProps {
  content: RemixNode
  isDisabled?: boolean
  class?: string
  children?: RemixNode
}

function getPlacementSide(placement: TooltipPlacement): string {
  if (placement.startsWith('top')) return 'top'
  if (placement.startsWith('bottom')) return 'bottom'
  if (placement.startsWith('left')) return 'left'
  return 'right'
}

export function Tooltip(handle: Handle, setup: TooltipSetup = {}) {
  let {
    color,
    radius = 'sm',
    placement = 'top',
    delay = 0,
    closeDelay = 0,
    showArrow,
    disableAnimation,
  } = setup

  let side = getPlacementSide(placement)
  let offset = showArrow ? 7 : 3

  const id = `tooltip-${handle.id}`
  const anchorName = `--tooltip-anchor-${handle.id}`
  let triggerEl: HTMLElement | undefined
  let tooltipEl: HTMLElement | undefined
  let showTimeout: ReturnType<typeof setTimeout> | undefined
  let hideTimeout: ReturnType<typeof setTimeout> | undefined
  let disabled = false

  function syncOpenState(isOpen: boolean) {
    if (tooltipEl) {
      if (isOpen) tooltipEl.setAttribute('data-open', '')
      else tooltipEl.removeAttribute('data-open')
    }
    if (triggerEl) {
      if (isOpen) triggerEl.setAttribute('data-open', '')
      else triggerEl.removeAttribute('data-open')
    }
  }

  function showTooltipFn(delayMs = 0) {
    if (disabled) return
    clearHideTimeout()
    clearShowTimeout()
    showTimeout = setTimeout(() => {
      if (!tooltipEl || tooltipEl.matches(':popover-open')) return
      tooltipEl.showPopover()
      syncOpenState(true)
      showTimeout = undefined
    }, delayMs)
  }

  function clearShowTimeout() {
    if (!showTimeout) return
    clearTimeout(showTimeout)
    showTimeout = undefined
  }

  function clearHideTimeout() {
    if (!hideTimeout) return
    clearTimeout(hideTimeout)
    hideTimeout = undefined
  }

  function hideTooltipFn(delayMs = 0) {
    clearShowTimeout()
    clearHideTimeout()
    hideTimeout = setTimeout(() => {
      if (!tooltipEl) return
      if (tooltipEl.matches(':popover-open')) tooltipEl.hidePopover()
      syncOpenState(false)
      hideTimeout = undefined
    }, delayMs)
  }

  return ({
    content,
    isDisabled = false,
    class: className,
    children,
  }: TooltipProps) => {
    disabled = isDisabled

    return (
      <>
        <span
          class="tooltip-trigger"
          style={`anchor-name: ${anchorName}`}
          {...(!isDisabled && { 'aria-describedby': id })}
          {...(isDisabled && { 'data-disabled': '' })}
          mix={[
            ref((node: HTMLElement, signal: AbortSignal) => {
              triggerEl = node
              signal.addEventListener('abort', () => {
                clearShowTimeout()
                clearHideTimeout()
                syncOpenState(false)
                triggerEl = undefined
              })
            }),
            on('pointerenter', () => showTooltipFn(delay)),
            on('pointerleave', () => hideTooltipFn(closeDelay)),
            on('focusin', () => showTooltipFn(delay)),
            on('focusout', () => {
              requestAnimationFrame(() => {
                if (!triggerEl?.contains(document.activeElement)) {
                  hideTooltipFn(closeDelay)
                }
              })
            }),
            on('keydown', (event) => {
              if (event.key === 'Escape') hideTooltipFn()
            }),
          ]}
        >
          {children}
        </span>
        <div
          id={id}
          class={cls('tooltip', className)}
          popover="manual"
          data-color={color}
          data-radius={radius}
          data-placement={placement}
          data-side={side}
          style={`position-anchor: ${anchorName}; --tooltip-offset: ${offset}px`}
          {...(!isDisabled ? { role: 'tooltip' } : { 'aria-hidden': 'true' })}
          {...(isDisabled && { 'data-disabled': '' })}
          {...(showArrow && { 'data-show-arrow': '' })}
          {...(disableAnimation && { 'data-disable-animation': '' })}
          mix={[
            ref((node: HTMLElement, signal: AbortSignal) => {
              tooltipEl = node
              signal.addEventListener('abort', () => {
                clearShowTimeout()
                clearHideTimeout()
                syncOpenState(false)
                tooltipEl = undefined
              })
            }),
          ]}
        >
          {showArrow && <span class="tooltip-arrow" aria-hidden="true" />}
          <div class="tooltip-content">{content}</div>
        </div>
      </>
    )
  }
}
