<script lang="ts">
  import '@umstack/core/css/card'
  import type { Snippet } from 'svelte'

  interface Props {
    children?: Snippet
  }

  let { children }: Props = $props()
</script>

<header class="card-header">
  {#if children}{@render children()}{/if}
</header>
