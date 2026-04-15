<script lang="ts">
  import '@umstack/core/css/alert-dialog'
  import type { Snippet } from 'svelte'

  interface Props {
    children?: Snippet
  }

  let { children }: Props = $props()
</script>

<footer class="alert-dialog-footer">
  {#if children}{@render children()}{/if}
</footer>
