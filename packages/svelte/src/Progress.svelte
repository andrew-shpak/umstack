<script lang="ts">
  import { progressPercent } from '@umstack/core'
  import '@umstack/core/css/progress'
  import type { SemanticColor, Size, Radius } from '@umstack/core/types'

  interface Props {
    value?: number
    minValue?: number
    maxValue?: number
    color?: SemanticColor
    size?: Size
    radius?: Radius
    striped?: boolean
    indeterminate?: boolean
    label?: string
    valueLabel?: string
    showValueLabel?: boolean
    disableAnimation?: boolean
  }

  let {
    value = 0,
    minValue = 0,
    maxValue = 100,
    color,
    size,
    radius,
    striped = false,
    indeterminate = false,
    label,
    valueLabel,
    showValueLabel = false,
    disableAnimation = false,
  }: Props = $props()

  let pct = $derived(progressPercent(value, minValue, maxValue))
  let displayValue = $derived(valueLabel || `${Math.round(pct)}%`)
</script>

<div
  class="progress"
  data-color={color}
  data-size={size}
  data-radius={radius}
  data-striped={striped || undefined}
  data-indeterminate={indeterminate || undefined}
  data-disable-animation={disableAnimation || undefined}
>
  <progress class="progress-native" max={100} value={indeterminate ? undefined : pct}
    aria-label={label} aria-valuetext={indeterminate ? undefined : displayValue}></progress>
  {#if label || showValueLabel}
    <div class="progress-label-wrapper">
      {#if label}
        <span class="progress-label">{label}</span>
      {/if}
      {#if showValueLabel}
        <span class="progress-value">{displayValue}</span>
      {/if}
    </div>
  {/if}
  <div aria-hidden="true" class="progress-track">
    <div
      class="progress-indicator"
      style:--progress-value={indeterminate ? undefined : `${pct}%`}
    ></div>
  </div>
</div>
