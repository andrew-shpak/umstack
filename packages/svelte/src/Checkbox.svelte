<script lang="ts">
  import '@umstack/core/css/checkbox'
  import type { SemanticColor, Size, Radius } from '@umstack/core/types'
  import type { Snippet } from 'svelte'

  interface Props {
    color?: SemanticColor
    size?: Size
    radius?: Radius
    lineThrough?: boolean
    disableAnimation?: boolean
    name?: string
    value?: string
    checked?: boolean
    indeterminate?: boolean
    disabled?: boolean
    readOnly?: boolean
    required?: boolean
    children?: Snippet
    icon?: Snippet
  }

  let {
    color,
    size,
    radius,
    lineThrough = false,
    disableAnimation = false,
    name,
    value,
    checked = $bindable(false),
    indeterminate = false,
    disabled = false,
    readOnly = false,
    required = false,
    children,
    icon,
  }: Props = $props()

  let inputRef: HTMLInputElement | undefined = $state(undefined)

  $effect(() => {
    if (inputRef) {
      inputRef.indeterminate = indeterminate
    }
  })

  function onChange(event: Event) {
    checked = (event.target as HTMLInputElement).checked
  }
</script>

<label
  class="checkbox"
  data-color={color}
  data-size={size}
  data-radius={radius}
  data-line-through={lineThrough || undefined}
  data-disable-animation={disableAnimation || undefined}
>
  <span class="checkbox-icon-wrapper">
    <input
      bind:this={inputRef}
      class="checkbox-input"
      type="checkbox"
      {name}
      {value}
      {checked}
      disabled={disabled || undefined}
      readonly={readOnly || undefined}
      required={required || undefined}
      aria-checked={indeterminate ? 'mixed' : undefined}
      onchange={onChange}
    />
    <span class="checkbox-icon" aria-hidden="true">
      {#if icon}
        {@render icon()}
      {:else}
        <svg
          viewBox="0 0 24 24"
          width="1em"
          height="1em"
          fill="none"
          stroke="currentColor"
          stroke-width="3"
        >
          <polyline points="4 12 10 18 20 6" />
        </svg>
      {/if}
    </span>
  </span>
  {#if children}
    <span class="checkbox-label">{@render children()}</span>
  {/if}
</label>
