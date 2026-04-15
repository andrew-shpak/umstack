<script lang="ts">
  import '@umstack/core/css/drawer'
  import type { Snippet } from 'svelte'

  interface Props {
    children?: Snippet
  }

  let { children }: Props = $props()
</script>

<header class="drawer-header">
  {#if children}{@render children()}{/if}
</header>
