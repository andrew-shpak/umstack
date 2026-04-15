<script lang="ts">
  import '@umstack/core/css/toast'
  import type { Snippet } from 'svelte'

  interface Props {
    placement?: 'top-right' | 'top-left' | 'top-center' | 'bottom-right' | 'bottom-left' | 'bottom-center'
    children?: Snippet
  }

  let {
    placement,
    children,
  }: Props = $props()
</script>

<div
  class="toast-region"
  data-placement={placement}
  aria-live="polite"
>
  {#if children}{@render children()}{/if}
</div>
