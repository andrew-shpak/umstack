<script lang="ts">
  import '@umstack/core/css/chip'
  import { xIcon } from '@umstack/core'
  import type { ChipVariant, SemanticColor, Size, Radius } from '@umstack/core/types'
  import type { Snippet } from 'svelte'

  interface Props {
    variant?: ChipVariant
    color?: SemanticColor
    size?: Size
    radius?: Radius
    disabled?: boolean
    closeable?: boolean
    avatar?: Snippet
    start?: Snippet
    end?: Snippet
    children?: Snippet
    onClose?: () => void
  }

  let {
    variant,
    color,
    size,
    radius,
    disabled,
    closeable,
    avatar,
    start,
    end,
    children,
    onClose,
  }: Props = $props()

  let isDot = $derived(variant === 'dot')
</script>

<span
  class="chip"
  data-variant={variant}
  data-color={color}
  data-size={size}
  data-radius={radius}
  data-disabled={disabled ? 'true' : undefined}
  data-closeable={closeable ? '' : undefined}
>
  {#if isDot}
    <span class="chip-dot" aria-hidden="true"></span>
  {/if}
  {#if avatar}{@render avatar()}{/if}
  {#if start}{@render start()}{/if}
  <span class="chip-content">
    {#if children}{@render children()}{/if}
  </span>
  {#if end}{@render end()}{/if}
  {#if closeable}
    <button
      type="button"
      class="chip-close"
      aria-label="Close"
      disabled={disabled || undefined}
      onclick={onClose}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d={xIcon} /></svg>
    </button>
  {/if}
</span>
