<script lang="ts">
  import '@umstack/core/css/alert-dialog'
  import type { Snippet } from 'svelte'

  interface Props {
    children?: Snippet
  }

  let { children }: Props = $props()
</script>

<div class="alert-dialog-body">
  {#if children}{@render children()}{/if}
</div>
