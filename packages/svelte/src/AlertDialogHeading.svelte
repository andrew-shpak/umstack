<script lang="ts">
  import '@umstack/core/css/alert-dialog'
  import type { Snippet } from 'svelte'

  interface Props {
    children?: Snippet
  }

  let { children }: Props = $props()
</script>

<h2 class="alert-dialog-heading">
  {#if children}{@render children()}{/if}
</h2>
