import { describeTooltipTrigger } from '@umstack/core'
import '@umstack/core/css/tooltip'
import { splitProps, createEffect, onMount, onCleanup, createUniqueId } from 'solid-js'
import type { JSX, ParentProps } from 'solid-js'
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
  const [local, rest] = splitProps(props, [...TOOLTIP_LOCAL_KEYS])
  const autoId = createUniqueId()
  const id = `tooltip-${autoId}`
  const anchorName = `--tooltip-anchor-${autoId}`
  let tooltipEl!: HTMLDivElement
  let triggerEl!: HTMLSpanElement
  let showTimeout: ReturnType<typeof setTimeout> | undefined
  let hideTimeout: ReturnType<typeof setTimeout> | undefined

  const placement = () => local.placement || 'top'
  const side = () => getPlacementSide(placement())
  const offset = () => local.showArrow ? 7 : 3

  function clearTimeouts() {
    if (showTimeout) { clearTimeout(showTimeout); showTimeout = undefined }
    if (hideTimeout) { clearTimeout(hideTimeout); hideTimeout = undefined }
  }

  function showTooltip(delayMs: number) {
    if (local.isDisabled) return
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

  createEffect(() => {
    if (triggerEl && !local.isDisabled) onCleanup(describeTooltipTrigger(triggerEl, id))
  })

  onCleanup(() => clearTimeouts())

  return (
    <>
      <span
        ref={triggerEl!}
        class="tooltip-trigger"
        style={`anchor-name: ${anchorName}`}
        aria-describedby={!local.isDisabled ? id : undefined}
        data-disabled={local.isDisabled || undefined}
        onPointerEnter={() => showTooltip(local.delay || 0)}
        onPointerLeave={() => hideTooltip(local.closeDelay || 0)}
        onFocusIn={() => showTooltip(local.delay || 0)}
        onFocusOut={() => {
          requestAnimationFrame(() => {
            if (!triggerEl?.contains(document.activeElement)) {
              hideTooltip(local.closeDelay || 0)
            }
          })
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') hideTooltip(0)
        }}
      >
        {local.children}
      </span>
      <div
        ref={(node: HTMLDivElement) => {
          tooltipEl = node
          local.ref?.(node)
        }}
        id={id}
        class={local.class ? `tooltip ${local.class}` : 'tooltip'}
        popover="manual"
        data-color={local.color}
        data-radius={local.radius || 'sm'}
        data-placement={placement()}
        data-side={side()}
        style={`position-anchor: ${anchorName}; --tooltip-offset: ${offset()}px`}
        role={!local.isDisabled ? 'tooltip' : undefined}
        aria-hidden={local.isDisabled ? 'true' : undefined}
        data-disabled={local.isDisabled || undefined}
        data-show-arrow={local.showArrow || undefined}
        data-disable-animation={local.disableAnimation || undefined}
        {...rest}
      >
        {local.showArrow && <span class="tooltip-arrow" aria-hidden="true" />}
        <div class="tooltip-content">{local.content}</div>
      </div>
    </>
  )
}
