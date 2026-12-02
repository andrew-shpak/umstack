<script lang="ts">
  import { mergeAriaIds, progressPercent } from '@umstack/core'
  import '@umstack/core/css/slider'
  import type { SemanticColor, Size } from '@umstack/core/types'

  const fieldId = $props.id()

  interface Props {
    'aria-label'?: string
    'aria-labelledby'?: string
    'aria-describedby'?: string
    color?: SemanticColor
    size?: Size
    min?: number
    max?: number
    step?: number
    value?: number
    label?: string
    showValue?: boolean
    disabled?: boolean
    name?: string
  }

  let {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    color = 'default',
    size = 'md',
    min = 0,
    max = 100,
    step = 1,
    value = $bindable(0),
    label,
    showValue = false,
    disabled = false,
    name,
  }: Props = $props()

  let resolvedValue = $derived(Math.min(max, Math.max(min, value)))
  let pct = $derived(progressPercent(resolvedValue, min, max))

  function onInput(event: Event) {
    value = Number((event.target as HTMLInputElement).value)
  }
</script>

<div
  class="slider"
  data-color={color}
  data-size={size}
  data-disabled={disabled ? 'true' : undefined}
>
  {#if label || showValue}
    <div class="slider-label-wrapper">
      {#if label}
        <label for={fieldId} class="slider-label">{label}</label>
      {/if}
      {#if showValue}
        <span class="slider-value">{resolvedValue}</span>
      {/if}
    </div>
  {/if}
  <input
        id={fieldId}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-describedby={mergeAriaIds(ariaDescribedby)}
    class="slider-input"
    type="range"
    {name}
    value={resolvedValue}
    {min}
    {max}
    {step}
    {disabled}
    style:--slider-percent="{pct}%"
    oninput={onInput}
  />
</div>
