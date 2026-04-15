<script lang="ts">
  import '@umstack/core/css/drawer'
  import type { Snippet } from 'svelte'

  interface Props {
    children?: Snippet
  }

  let { children }: Props = $props()
</script>

<footer class="drawer-footer">
  {#if children}{@render children()}{/if}
</footer>
