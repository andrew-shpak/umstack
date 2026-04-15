<script lang="ts">
  import '@umstack/core/css/drawer'
  import type { Snippet } from 'svelte'

  interface Props {
    children?: Snippet
  }

  let { children }: Props = $props()
</script>

<div class="drawer-body">
  {#if children}{@render children()}{/if}
</div>
