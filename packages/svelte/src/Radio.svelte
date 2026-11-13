<script lang="ts">
  import '@umstack/core/css/radio'
  import type { SemanticColor, Size } from '@umstack/core/types'
  import type { Snippet } from 'svelte'
  import { getContext } from 'svelte'

  interface Props {
    'aria-label'?: string
    'aria-labelledby'?: string
    'aria-describedby'?: string
    value: string
    color?: SemanticColor
    size?: Size
    disabled?: boolean
    description?: string
    children?: Snippet
  }

  let {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    value,
    color,
    size,
    disabled = false,
    description,
    children,
  }: Props = $props()

  const group = getContext<any>('um-radio-group')

  let resolvedColor = $derived(color ?? group?.color)
  let resolvedSize = $derived(size ?? group?.size)
  let resolvedDisabled = $derived(Boolean(group?.disabled || disabled))
  let resolvedRequired = $derived(Boolean(group?.required))
  let resolvedName = $derived(group?.name)
  let resolvedChecked = $derived(
    group?.value !== undefined ? group.value === value : undefined
  )

  function onChange() {
    if (group) {
      group.value = value
    }
  }
</script>

<label
  class="radio"
  data-color={resolvedColor}
  data-size={resolvedSize}
>
  <input
    aria-label={ariaLabel}
    aria-labelledby={ariaLabelledby}
    aria-describedby={ariaDescribedby}
    class="radio-input"
    type="radio"
    name={resolvedName}
    {value}
    checked={resolvedChecked}
    disabled={resolvedDisabled || undefined}
    required={resolvedRequired || undefined}
    onchange={onChange}
  />
  <span class="radio-label-wrapper">
    <span class="radio-label">{#if children}{@render children()}{/if}</span>
    {#if description}
      <span class="radio-description">{description}</span>
    {/if}
  </span>
</label>
