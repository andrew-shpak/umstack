<script lang="ts">
  import '@umstack/core/css/tabs'
  import type { Snippet } from 'svelte'

  interface Props {
    ariaLabel?: string
    children?: Snippet
  }

  let { ariaLabel, children }: Props = $props()
</script>

<div class="tabs-list" role="tablist" aria-label={ariaLabel}>
  {#if children}{@render children()}{/if}
</div>
