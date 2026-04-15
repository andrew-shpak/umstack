<script lang="ts">
  import '@umstack/core/css/navbar'
  import type { Snippet } from 'svelte'

  interface Props {
    children?: Snippet
  }

  let { children }: Props = $props()
</script>

<div class="navbar-brand">
  {#if children}{@render children()}{/if}
</div>
