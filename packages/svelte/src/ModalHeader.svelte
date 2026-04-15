<script lang="ts">
  import '@umstack/core/css/modal'
  import type { Snippet } from 'svelte'

  interface Props {
    children?: Snippet
  }

  let { children }: Props = $props()
</script>

<header class="modal-header">
  {#if children}{@render children()}{/if}
</header>
