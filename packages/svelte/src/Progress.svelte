<script lang="ts">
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

  let safeRange = $derived(maxValue - minValue || 1)
  let pct = $derived(Math.min(100, Math.max(0, ((value - minValue) / safeRange) * 100)))
  let displayValue = $derived(valueLabel || `${Math.round(pct)}%`)
</script>

<div
  class="progress"
  role="progressbar"
  aria-valuenow={indeterminate ? undefined : value}
  aria-valuemin={minValue}
  aria-valuemax={maxValue}
  aria-label={label}
  aria-valuetext={indeterminate ? undefined : displayValue}
  data-color={color}
  data-size={size}
  data-radius={radius}
  data-striped={striped || undefined}
  data-indeterminate={indeterminate || undefined}
  data-disable-animation={disableAnimation || undefined}
>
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
  <div class="progress-track">
    <div
      class="progress-indicator"
      style:--progress-value={indeterminate ? undefined : `${pct}%`}
    ></div>
  </div>
</div>
