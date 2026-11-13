<script setup lang="ts">
import { describeTooltipTrigger } from '@umstack/core'

import '@umstack/core/css/tooltip'
import type { TooltipPlacement, TooltipColor, Radius } from '@umstack/core/types'
import { ref, onUnmounted, useId, watchEffect } from 'vue'

const props = withDefaults(defineProps<{
  content: string
  color?: TooltipColor
  radius?: Radius
  placement?: TooltipPlacement
  delay?: number
  closeDelay?: number
  showArrow?: boolean
  isDisabled?: boolean
  disableAnimation?: boolean
}>(), {
  radius: 'sm',
  placement: 'top',
  delay: 0,
  closeDelay: 0,
})

const autoId = useId()
const id = `tooltip-${autoId}`
const anchorName = `--tooltip-anchor-${autoId}`

function getPlacementSide(placement: TooltipPlacement): string {
  if (placement.startsWith('top')) return 'top'
  if (placement.startsWith('bottom')) return 'bottom'
  if (placement.startsWith('left')) return 'left'
  return 'right'
}

const side = getPlacementSide(props.placement)
const offset = props.showArrow ? 7 : 3

const tooltipRef = ref<HTMLElement | null>(null)
const triggerRef = ref<HTMLElement | null>(null)
let showTimeout: ReturnType<typeof setTimeout> | undefined
let hideTimeout: ReturnType<typeof setTimeout> | undefined

function clearTimeouts() {
  if (showTimeout) { clearTimeout(showTimeout); showTimeout = undefined }
  if (hideTimeout) { clearTimeout(hideTimeout); hideTimeout = undefined }
}

function showTooltip(delayMs: number) {
  if (props.isDisabled) return
  clearTimeouts()
  showTimeout = setTimeout(() => {
    if (!tooltipRef.value) return
    try { if (!tooltipRef.value.matches(':popover-open')) tooltipRef.value.showPopover() } catch {}
    tooltipRef.value.setAttribute('data-open', '')
    triggerRef.value?.setAttribute('data-open', '')
    showTimeout = undefined
  }, delayMs)
}

function hideTooltip(delayMs: number) {
  clearTimeouts()
  hideTimeout = setTimeout(() => {
    if (!tooltipRef.value) return
    try { if (tooltipRef.value.matches(':popover-open')) tooltipRef.value.hidePopover() } catch {}
    tooltipRef.value.removeAttribute('data-open')
    triggerRef.value?.removeAttribute('data-open')
    hideTimeout = undefined
  }, delayMs)
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') hideTooltip(0)
}

function handleFocusout() {
  requestAnimationFrame(() => {
    if (!triggerRef.value?.contains(document.activeElement)) {
      hideTooltip(props.closeDelay)
    }
  })
}

watchEffect(onCleanup => {
  if (triggerRef.value && !props.isDisabled) onCleanup(describeTooltipTrigger(triggerRef.value, id))
}, { flush: 'post' })

onUnmounted(() => clearTimeouts())
</script>

<template>
  <span
    ref="triggerRef"
    class="tooltip-trigger"
    :style="`anchor-name: ${anchorName}`"
    :aria-describedby="!isDisabled ? id : undefined"
    :data-disabled="isDisabled || undefined"
    @pointerenter="showTooltip(delay)"
    @pointerleave="hideTooltip(closeDelay)"
    @focusin="showTooltip(delay)"
    @focusout="handleFocusout"
    @keydown="handleKeydown"
  >
    <slot />
  </span>
  <div
    :id="id"
    ref="tooltipRef"
    class="tooltip"
    popover="manual"
    :data-color="color"
    :data-radius="radius"
    :data-placement="placement"
    :data-side="side"
    :style="`position-anchor: ${anchorName}; --tooltip-offset: ${offset}px`"
    :role="!isDisabled ? 'tooltip' : undefined"
    :aria-hidden="isDisabled ? 'true' : undefined"
    :data-disabled="isDisabled || undefined"
    :data-show-arrow="showArrow || undefined"
    :data-disable-animation="disableAnimation || undefined"
  >
    <span v-if="showArrow" class="tooltip-arrow" aria-hidden="true" />
    <div class="tooltip-content">{{ content }}</div>
  </div>
</template>
