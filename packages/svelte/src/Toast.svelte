<script lang="ts">
  import '@umstack/core/css/toast'
  import type { Snippet } from 'svelte'

  interface Props {
    color?: string
    variant?: string
    closeable?: boolean
    exiting?: boolean
    duration?: number
    title?: Snippet
    icon?: Snippet
    children?: Snippet
    onclose?: () => void
  }

  let {
    color,
    variant,
    closeable = false,
    exiting = false,
    duration,
    title,
    icon,
    children,
    onclose,
  }: Props = $props()
</script>

<div
  class="toast"
  role="alert"
  data-variant={variant}
  data-color={color}
  data-exiting={exiting ? 'true' : undefined}
>
  {#if icon}<span class="toast-icon" aria-hidden="true">{@render icon()}</span>{/if}
  <div class="toast-body">
    {#if title}<div class="toast-title">{@render title()}</div>{/if}
    {#if children}<div class="toast-description">{@render children()}</div>{/if}
  </div>
  {#if closeable}
    <button type="button" class="toast-close" aria-label="Dismiss" onclick={onclose}>
      <svg aria-hidden="true" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="18" x2="6" y1="6" y2="18" />
        <line x1="6" x2="18" y1="6" y2="18" />
      </svg>
    </button>
  {/if}
  {#if duration !== undefined && duration > 0}
    <div class="toast-progress" aria-hidden="true" style="--toast-duration: {duration}ms"></div>
  {/if}
</div>
