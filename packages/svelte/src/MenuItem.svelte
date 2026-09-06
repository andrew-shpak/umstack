<script lang="ts">
  import '@umstack/core/css/menu'
  import type { Snippet } from 'svelte'

  interface Props {
    active?: boolean
    selected?: boolean
    disabled?: boolean
    danger?: boolean
    shortcut?: string
    icon?: Snippet
    description?: Snippet
    children?: Snippet
    onclick?: (e: MouseEvent) => void
  }

  let {
    active = false,
    selected = false,
    disabled = false,
    danger = false,
    shortcut,
    icon,
    description,
    children,
    onclick,
  }: Props = $props()
</script>

<div
  class="menu-item"
  role="menuitem"
  tabindex={disabled ? -1 : 0}
  data-active={active ? 'true' : undefined}
  data-selected={selected ? 'true' : undefined}
  data-disabled={disabled ? 'true' : undefined}
  data-danger={danger ? 'true' : undefined}
  aria-disabled={disabled || undefined}
  onclick={(event) => { if (!disabled) onclick?.(event) }}
  onkeydown={(event) => {
    if (!disabled && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault()
      event.currentTarget.click()
    }
  }}
>
  {#if icon}<span class="menu-item-icon">{@render icon()}</span>{/if}
  <span class="menu-item-content">
    {#if children}{@render children()}{/if}
    {#if description}<span class="menu-item-description">{@render description()}</span>{/if}
  </span>
  {#if shortcut}<span class="menu-item-shortcut">{shortcut}</span>{/if}
</div>
