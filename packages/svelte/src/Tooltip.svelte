<script lang="ts">
import { describeTooltipTrigger } from '@umstack/core'

  import '@umstack/core/css/tooltip'
  import type { TooltipPlacement, TooltipColor, Radius } from '@umstack/core/types'
  import type { Snippet } from 'svelte'

  interface Props {
    content: string
    color?: TooltipColor
    radius?: Radius
    placement?: TooltipPlacement
    delay?: number
    closeDelay?: number
    showArrow?: boolean
    isDisabled?: boolean
    disableAnimation?: boolean
    children?: Snippet
  }

  let {
    content,
    color,
    radius = 'sm',
    placement = 'top',
    delay = 0,
    closeDelay = 0,
    showArrow = false,
    isDisabled = false,
    disableAnimation = false,
    children,
  }: Props = $props()

  let tooltipRef: HTMLElement | undefined = $state(undefined)
  let triggerRef: HTMLElement | undefined = $state(undefined)
  let showTimeout: ReturnType<typeof setTimeout> | undefined
  let hideTimeout: ReturnType<typeof setTimeout> | undefined

  const id = $props.id()
  const anchorName = `--tooltip-anchor-${id}`

  function getPlacementSide(p: TooltipPlacement): string {
    if (p.startsWith('top')) return 'top'
    if (p.startsWith('bottom')) return 'bottom'
    if (p.startsWith('left')) return 'left'
    return 'right'
  }

  $effect(() => {
    return () => clearTimeouts()
  })

  $effect(() => {
    if (triggerRef && !isDisabled) return describeTooltipTrigger(triggerRef, id)
  })

  const side = $derived(getPlacementSide(placement))
  const offset = $derived(showArrow ? 7 : 3)

  function clearTimeouts() {
    if (showTimeout) { clearTimeout(showTimeout); showTimeout = undefined }
    if (hideTimeout) { clearTimeout(hideTimeout); hideTimeout = undefined }
  }

  function showTooltip(delayMs: number) {
    if (isDisabled) return
    clearTimeouts()
    showTimeout = setTimeout(() => {
      if (!tooltipRef) return
      try { if (!tooltipRef.matches(':popover-open')) tooltipRef.showPopover() } catch {}
      tooltipRef.setAttribute('data-open', '')
      triggerRef?.setAttribute('data-open', '')
      showTimeout = undefined
    }, delayMs)
  }

  function hideTooltip(delayMs: number) {
    clearTimeouts()
    hideTimeout = setTimeout(() => {
      if (!tooltipRef) return
      try { if (tooltipRef.matches(':popover-open')) tooltipRef.hidePopover() } catch {}
      tooltipRef.removeAttribute('data-open')
      triggerRef?.removeAttribute('data-open')
      hideTimeout = undefined
    }, delayMs)
  }

  function handleFocusout() {
    requestAnimationFrame(() => {
      if (!triggerRef?.contains(document.activeElement)) {
        hideTooltip(closeDelay)
      }
    })
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') hideTooltip(0)
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<span
  bind:this={triggerRef}
  class="tooltip-trigger"
  role="group"
  style="anchor-name: {anchorName}"
  aria-describedby={!isDisabled ? id : undefined}
  data-disabled={isDisabled || undefined}
  onpointerenter={() => showTooltip(delay)}
  onpointerleave={() => hideTooltip(closeDelay)}
  onfocusin={() => showTooltip(delay)}
  onfocusout={handleFocusout}
>
  {#if children}{@render children()}{/if}
</span>
<div
  bind:this={tooltipRef}
  {id}
  class="tooltip"
  popover="manual"
  data-color={color}
  data-radius={radius}
  data-placement={placement}
  data-side={side}
  style="position-anchor: {anchorName}; --tooltip-offset: {offset}px"
  role={!isDisabled ? 'tooltip' : undefined}
  aria-hidden={isDisabled ? 'true' : undefined}
  data-disabled={isDisabled || undefined}
  data-show-arrow={showArrow || undefined}
  data-disable-animation={disableAnimation || undefined}
>
  {#if showArrow}<span class="tooltip-arrow" aria-hidden="true"></span>{/if}
  <div class="tooltip-content">{content}</div>
</div>
