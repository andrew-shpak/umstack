<script lang="ts">
  import '@umstack/core/css/accordion'
  import type { Snippet } from 'svelte'

  interface Props {
    title: string
    subtitle?: string
    disabled?: boolean
    defaultOpen?: boolean
    children?: Snippet
  }

  let {
    title,
    subtitle,
    disabled,
    defaultOpen,
    children,
  }: Props = $props()
</script>

<details
  class="accordion-item"
  data-disabled={disabled ? 'true' : undefined}
  open={defaultOpen || undefined}
>
  <summary
    class="accordion-trigger"
    aria-disabled={disabled || undefined}
    tabindex={disabled ? -1 : undefined}
    onclick={event => { if (disabled) event.preventDefault() }}
  >
    <h2 class="accordion-heading">
      <span class="accordion-title-wrapper">
        <span class="accordion-title">{title}</span>
        {#if subtitle}
          <span class="accordion-subtitle">{subtitle}</span>
        {/if}
      </span>
    </h2>
    <span class="accordion-trigger-icon" aria-hidden="true">
      <svg
        aria-hidden="true"
        fill="none"
        height="1em"
        viewBox="0 0 24 24"
        width="1em"
        stroke="currentColor"
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke-width="1.5"
      >
        <path d="M15.5 19l-7-7 7-7" />
      </svg>
    </span>
  </summary>
  <div class="accordion-content">
    {#if children}{@render children()}{/if}
  </div>
</details>
