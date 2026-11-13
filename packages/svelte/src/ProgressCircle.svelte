<script lang="ts">
  import { progressPercent } from '@umstack/core'
  import '@umstack/core/css/progress-circle'
  import type { SemanticColor, Size } from '@umstack/core/types'
  import type { Snippet } from 'svelte'

  const RADIUS = 16
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS

  interface Props {
    label?: string
    value?: number
    minValue?: number
    maxValue?: number
    strokeWidth?: number
    color?: SemanticColor
    size?: Size
    indeterminate?: boolean
    disableAnimation?: boolean
    children?: Snippet
  }

  let {
    label,
    value = 0,
    minValue = 0,
    maxValue = 100,
    strokeWidth = 3,
    color,
    size,
    indeterminate = false,
    disableAnimation = false,
    children,
  }: Props = $props()

  let pct = $derived(progressPercent(value, minValue, maxValue))
  let offset = $derived(indeterminate ? 0 : CIRCUMFERENCE - (pct / 100) * CIRCUMFERENCE)
</script>

<div
  class="progress-circle"
  data-color={color}
  data-size={size}
  data-indeterminate={indeterminate || undefined}
  data-disable-animation={disableAnimation || undefined}
>
  <progress class="progress-native" max={100} value={indeterminate ? undefined : pct}
    aria-label={label ?? 'Progress'} aria-valuetext={indeterminate ? undefined : `${pct}%`}></progress>
  <svg aria-hidden="true" class="progress-circle-track" viewBox="0 0 36 36" fill="none">
    <circle
      class="progress-circle-bg"
      cx="18" cy="18" r={RADIUS}
      stroke-width={strokeWidth}
    />
    <circle
      class="progress-circle-fill"
      cx="18" cy="18" r={RADIUS}
      stroke-width={strokeWidth}
      stroke-dasharray={CIRCUMFERENCE}
      stroke-dashoffset={offset}
      stroke-linecap="round"
      transform="rotate(-90 18 18)"
    />
  </svg>
  {#if children}
    <div class="progress-circle-content">{@render children()}</div>
  {/if}
</div>
