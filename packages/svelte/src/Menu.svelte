<script lang="ts">
  import '@umstack/core/css/menu'
  import type { Snippet } from 'svelte'

  interface Props {
    'aria-label'?: string
    'aria-labelledby'?: string
    'aria-describedby'?: string
    children?: Snippet
  }

  let {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    children,
  }: Props = $props()
</script>

<div
    aria-label={ariaLabel}
    aria-labelledby={ariaLabelledby}
    aria-describedby={ariaDescribedby} class="menu" role="menu">
  {#if children}{@render children()}{/if}
</div>
