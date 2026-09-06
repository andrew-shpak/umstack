<script lang="ts">
  import '@umstack/core/css/listbox'
  import type { Snippet } from 'svelte'

  interface Props {
    selected?: boolean
    active?: boolean
    disabled?: boolean
    startContent?: Snippet
    endContent?: Snippet
    description?: Snippet
    children?: Snippet
    onclick?: (e: MouseEvent) => void
  }

  let {
    selected = false,
    active = false,
    disabled = false,
    startContent,
    endContent,
    description,
    children,
    onclick,
  }: Props = $props()
</script>

<div
  class="listbox-item"
  role="option"
  aria-selected={selected || undefined}
  data-selected={selected ? 'true' : undefined}
  data-active={active ? 'true' : undefined}
  data-disabled={disabled ? 'true' : undefined}
  tabindex={disabled ? -1 : 0}
  aria-disabled={disabled || undefined}
  onclick={(event) => { if (!disabled) onclick?.(event) }}
  onkeydown={(event) => {
    if (!disabled && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault()
      event.currentTarget.click()
    }
  }}
>
  {#if startContent}<span class="listbox-item-start">{@render startContent()}</span>{/if}
  <span class="listbox-item-content">
    {#if children}{@render children()}{/if}
    {#if description}<span class="listbox-item-description">{@render description()}</span>{/if}
  </span>
  {#if endContent}<span class="listbox-item-end">{@render endContent()}</span>{/if}
</div>
