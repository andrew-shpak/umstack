<script lang="ts">
  import '@umstack/core/css/breadcrumbs'
  import type { Snippet } from 'svelte'

  interface Props {
    href?: string
    isCurrent?: boolean
    disabled?: boolean
    separator?: Snippet
    startContent?: Snippet
    endContent?: Snippet
    children?: Snippet
  }

  let {
    href,
    isCurrent,
    disabled,
    separator,
    startContent,
    endContent,
    children,
  }: Props = $props()
</script>

<li
  class="breadcrumb-item"
  data-current={isCurrent ? '' : undefined}
  aria-current={isCurrent ? 'page' : undefined}
>
  {#if startContent}
    {@render startContent()}
  {/if}
  {#if href && !isCurrent}
    <a class="breadcrumb-link" {href}>
      {#if children}{@render children()}{/if}
    </a>
  {:else}
    <span>
      {#if children}{@render children()}{/if}
    </span>
  {/if}
  {#if endContent}
    {@render endContent()}
  {/if}
  {#if !isCurrent}
    <span class="breadcrumb-separator" aria-hidden="true">
      {#if separator}
        {@render separator()}
      {:else}
        <svg
          viewBox="0 0 24 24"
          width="1em"
          height="1em"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <polyline points="9 6 15 12 9 18" />
        </svg>
      {/if}
    </span>
  {/if}
</li>
