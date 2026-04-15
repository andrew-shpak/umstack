<script lang="ts">
  import '@umstack/core/css/alert-dialog'
  import type { Snippet } from 'svelte'

  interface Props {
    children?: Snippet
  }

  let { children }: Props = $props()
</script>

<header class="alert-dialog-header">
  {#if children}{@render children()}{/if}
</header>
