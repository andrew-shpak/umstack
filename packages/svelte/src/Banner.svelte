<script lang="ts">
  import { cls, xIcon } from '@umstack/core'
  import type { BannerProps } from './banner.js'
  import '@umstack/core/css/banner'

  let {
    label,
    color,
    dismissible,
    closeLabel,
    onDismiss,
    children,
    actions,
    class: className,
    ...rest
  }: BannerProps = $props()

  let dismissed = $state(false)

  function dismiss() {
    if (dismissed) return
    dismissed = true
    onDismiss?.()
  }
</script>

{#if !dismissed}
  <div
    {...rest}
    class={cls('banner', className as string | undefined)}
    role="region"
    aria-label={rest['aria-label'] ?? (label || 'Announcement')}
    data-color={color}
    data-dismissible={dismissible ? '' : undefined}
  >
    <div class="banner-content">{@render children?.()}</div>
    {#if actions}
      <div class="banner-actions">{@render actions()}</div>
    {/if}
    {#if dismissible}
      <button
        type="button"
        class="banner-close"
        aria-label={closeLabel || 'Dismiss'}
        onclick={dismiss}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d={xIcon} />
        </svg>
      </button>
    {/if}
  </div>
{/if}
