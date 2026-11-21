import { describeTooltipTrigger } from '@umstack/core'
import '@umstack/core/css/tooltip'
import { omit, createEffect, onCleanup, createUniqueId } from 'solid-js'
import type { ParentProps } from 'solid-js'
import type { JSX } from '@solidjs/web'
import type { TooltipPlacement, TooltipColor, Radius } from '@umstack/core'

function getPlacementSide(placement: string): string {
  if (placement.startsWith('top')) return 'top'
  if (placement.startsWith('bottom')) return 'bottom'
  if (placement.startsWith('left')) return 'left'
  return 'right'
}

export interface TooltipProps extends ParentProps {
  content: string | JSX.Element
  color?: TooltipColor
  radius?: Radius
  placement?: TooltipPlacement
  delay?: number
  closeDelay?: number
  showArrow?: boolean
  isDisabled?: boolean
  disableAnimation?: boolean
  class?: string
  ref?: (el: HTMLElement) => void
}

const TOOLTIP_LOCAL_KEYS = [
  'children', 'class', 'ref', 'content', 'color', 'radius', 'placement',
  'delay', 'closeDelay', 'showArrow', 'isDisabled', 'disableAnimation',
] as const

export function Tooltip(props: TooltipProps) {
  const rest = omit(props, ...TOOLTIP_LOCAL_KEYS)
  const autoId = createUniqueId()
  const id = `tooltip-${autoId}`
  const anchorName = `--tooltip-anchor-${autoId}`
  let tooltipEl!: HTMLDivElement
  let triggerEl!: HTMLSpanElement
  let showTimeout: ReturnType<typeof setTimeout> | undefined
  let hideTimeout: ReturnType<typeof setTimeout> | undefined

  const placement = () => props.placement || 'top'
  const side = () => getPlacementSide(placement())
  const offset = () => props.showArrow ? 7 : 3

  function clearTimeouts() {
    if (showTimeout) { clearTimeout(showTimeout); showTimeout = undefined }
    if (hideTimeout) { clearTimeout(hideTimeout); hideTimeout = undefined }
  }

  function showTooltip(delayMs: number) {
    if (props.isDisabled) return
    clearTimeouts()
    showTimeout = setTimeout(() => {
      if (!tooltipEl) return
      try { if (!tooltipEl.matches(':popover-open')) tooltipEl.showPopover() } catch {}
      tooltipEl.setAttribute('data-open', '')
      triggerEl?.setAttribute('data-open', '')
      showTimeout = undefined
    }, delayMs)
  }

  function hideTooltip(delayMs: number) {
    clearTimeouts()
    hideTimeout = setTimeout(() => {
      if (!tooltipEl) return
      try { if (tooltipEl.matches(':popover-open')) tooltipEl.hidePopover() } catch {}
      tooltipEl.removeAttribute('data-open')
      triggerEl?.removeAttribute('data-open')
      hideTimeout = undefined
    }, delayMs)
  }

  createEffect(() => props.isDisabled, disabled => {
    if (triggerEl && !disabled) return describeTooltipTrigger(triggerEl, id)
  })

  onCleanup(() => clearTimeouts())

  return (
    <>
      <span
        ref={triggerEl!}
        class="tooltip-trigger"
        style={`anchor-name: ${anchorName}`}
        aria-describedby={!props.isDisabled ? id : undefined}
        data-disabled={props.isDisabled || undefined}
        onPointerEnter={() => showTooltip(props.delay || 0)}
        onPointerLeave={() => hideTooltip(props.closeDelay || 0)}
        onFocusIn={() => showTooltip(props.delay || 0)}
        onFocusOut={() => {
          requestAnimationFrame(() => {
            if (!triggerEl?.contains(document.activeElement)) {
              hideTooltip(props.closeDelay || 0)
            }
          })
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') hideTooltip(0)
        }}
      >
        {props.children}
      </span>
      <div
        ref={(node: HTMLDivElement) => {
          tooltipEl = node
          props.ref?.(node)
        }}
        id={id}
        class={props.class ? `tooltip ${props.class}` : 'tooltip'}
        popover="manual"
        data-color={props.color}
        data-radius={props.radius || 'sm'}
        data-placement={placement()}
        data-side={side()}
        style={`position-anchor: ${anchorName}; --tooltip-offset: ${offset()}px`}
        role={!props.isDisabled ? 'tooltip' : undefined}
        aria-hidden={props.isDisabled ? 'true' : undefined}
        data-disabled={props.isDisabled || undefined}
        data-show-arrow={props.showArrow || undefined}
        data-disable-animation={props.disableAnimation || undefined}
        {...rest}
      >
        {props.showArrow && <span class="tooltip-arrow" aria-hidden="true" />}
        <div class="tooltip-content">{props.content}</div>
      </div>
    </>
  )
}
