<script lang="ts">
  import '@umstack/core/css/switch'
  import type { SemanticColor, Size } from '@umstack/core/types'
  import type { Snippet } from 'svelte'

  interface Props {
    color?: SemanticColor
    size?: Size
    disableAnimation?: boolean
    id?: string
    name?: string
    value?: string
    checked?: boolean
    disabled?: boolean
    readOnly?: boolean
    required?: boolean
    ariaLabel?: string
    ariaLabelledby?: string
    startContent?: Snippet
    endContent?: Snippet
    thumbIcon?: Snippet
    children?: Snippet
  }

  let {
    color = 'primary',
    size = 'md',
    disableAnimation = false,
    id,
    name,
    value,
    checked = $bindable(false),
    disabled = false,
    readOnly = false,
    required = false,
    ariaLabel,
    ariaLabelledby,
    startContent,
    endContent,
    thumbIcon,
    children,
  }: Props = $props()

  let inputValue = $derived(value ?? 'on')

  function onChange(event: Event) {
    checked = (event.target as HTMLInputElement).checked
  }
</script>

<label
  class="switch"
  data-color={color}
  data-size={size}
  data-disabled={disabled ? 'true' : undefined}
  data-readonly={readOnly ? 'true' : undefined}
  data-disable-animation={disableAnimation || undefined}
>
  {#if readOnly && checked}
    <input type="hidden" {name} value={inputValue} />
  {/if}
  <input
    class="switch-input"
    type="checkbox"
    role="switch"
    {id}
    name={readOnly ? undefined : name}
    value={inputValue}
    {checked}
    disabled={disabled || readOnly}
    aria-readonly={readOnly ? 'true' : undefined}
    aria-label={ariaLabel}
    aria-labelledby={ariaLabelledby}
    required={required || undefined}
    onchange={onChange}
  />
  <span class="switch-wrapper" aria-hidden="true">
    {#if startContent}
      <span class="switch-start-content">{@render startContent()}</span>
    {/if}
    <span class="switch-thumb">
      {#if thumbIcon}
        <span class="switch-thumb-icon">{@render thumbIcon()}</span>
      {/if}
    </span>
    {#if endContent}
      <span class="switch-end-content">{@render endContent()}</span>
    {/if}
  </span>
  {#if children}
    <span class="switch-label">{@render children()}</span>
  {/if}
</label>
