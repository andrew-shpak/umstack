<script lang="ts">
  import '@umstack/core/css/alert'
  import { xIcon } from '@umstack/core'
  import type { AlertVariant, SemanticColor, Radius } from '@umstack/core/types'
  import type { Snippet } from 'svelte'

  interface Props {
    variant?: AlertVariant
    color?: SemanticColor
    radius?: Radius
    title?: string
    dismissible?: boolean
    icon?: Snippet
    children?: Snippet
    onDismiss?: () => void
  }

  let {
    variant = 'flat',
    color = 'default',
    radius,
    title,
    dismissible = false,
    icon,
    children,
    onDismiss,
  }: Props = $props()

  let dismissing = $state(false)
  let dismissed = $state(false)

  function handleDismiss() {
    dismissing = true
  }

  function handleAnimationEnd() {
    if (dismissing) {
      dismissed = true
      dismissing = false
      onDismiss?.()
    }
  }
</script>

{#if !dismissed}
  <div
    class="alert"
    role="alert"
    data-variant={variant}
    data-color={color}
    data-radius={radius}
    data-dismissible={dismissible ? 'true' : undefined}
    data-dismissing={dismissing ? 'true' : undefined}
    onanimationend={handleAnimationEnd}
  >
    {#if icon}
      <span class="alert-icon" aria-hidden="true">{@render icon()}</span>
    {/if}
    <div class="alert-body">
      {#if title}
        <div class="alert-title">{title}</div>
      {/if}
      <div class="alert-description">
        {#if children}{@render children()}{/if}
      </div>
    </div>
    {#if dismissible}
      <button
        type="button"
        class="alert-close"
        aria-label="Dismiss"
        onclick={handleDismiss}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d={xIcon} /></svg>
      </button>
    {/if}
  </div>
{/if}
