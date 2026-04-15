<script lang="ts">
  import '@umstack/core/css/modal'
  import type { Snippet } from 'svelte'

  interface Props {
    children?: Snippet
  }

  let { children }: Props = $props()
</script>

<footer class="modal-footer">
  {#if children}{@render children()}{/if}
</footer>
