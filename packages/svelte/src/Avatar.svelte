<script lang="ts">
  import '@umstack/core/css/avatar'
  import type { SemanticColor, Size, Radius } from '@umstack/core/types'
  import type { Snippet } from 'svelte'

  interface Props {
    src?: string
    alt?: string
    name?: string
    color?: SemanticColor
    size?: Size
    radius?: Radius
    bordered?: boolean
    disabled?: boolean
    icon?: Snippet
    fallback?: Snippet
  }

  let {
    src,
    alt,
    name,
    color,
    size,
    radius,
    bordered,
    disabled,
    icon,
    fallback,
  }: Props = $props()

  let imgLoaded = $state(false)
  let imgError = $state(false)
  let showFallback = $derived(!src || imgError)

  let initials = $derived(
    name
      ? name
          .split(/\s+/)
          .map((w) => w[0])
          .filter(Boolean)
          .slice(0, 2)
          .join('')
          .toUpperCase()
      : ''
  )
</script>

<span
  class="avatar"
  data-color={color}
  data-size={size}
  data-radius={radius}
  data-bordered={bordered ? '' : undefined}
  data-disabled={disabled ? 'true' : undefined}
>
  {#if src && !imgError}
    <img
      class="avatar-img"
      {src}
      alt={alt || name || ''}
      data-loaded={imgLoaded ? 'true' : undefined}
      onload={() => (imgLoaded = true)}
      onerror={() => (imgError = true)}
    />
  {/if}
  {#if showFallback && name}
    <span class="avatar-name">{initials}</span>
  {/if}
  {#if showFallback && !name && icon}
    <span class="avatar-icon">{@render icon()}</span>
  {/if}
  {#if showFallback && !name && !icon && fallback}
    <span class="avatar-fallback">{@render fallback()}</span>
  {/if}
</span>
