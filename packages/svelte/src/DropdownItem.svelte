<script lang="ts">
  import '@umstack/core/css/dropdown'
  import type { Snippet } from 'svelte'

  interface Props {
    active?: boolean
    disabled?: boolean
    danger?: boolean
    children?: Snippet
    onclick?: (e: MouseEvent) => void
  }

  let {
    active = false,
    disabled = false,
    danger = false,
    children,
    onclick,
  }: Props = $props()
</script>

<button type="button" {disabled}
  class="dropdown-item"
  role="menuitem"
  tabindex={disabled ? -1 : 0}
  data-active={active ? 'true' : undefined}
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
  {#if children}{@render children()}{/if}
</button>
