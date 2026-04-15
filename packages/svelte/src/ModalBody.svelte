<script lang="ts">
  import '@umstack/core/css/modal'
  import type { Snippet } from 'svelte'

  interface Props {
    children?: Snippet
  }

  let { children }: Props = $props()
</script>

<div class="modal-body">
  {#if children}{@render children()}{/if}
</div>
