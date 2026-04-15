<script lang="ts">
  import '@umstack/core/css/toggle-button'
  import type { Orientation } from '@umstack/core/types'
  import type { Snippet } from 'svelte'

  interface Props {
    orientation?: Orientation
    children?: Snippet
  }

  let {
    orientation = 'horizontal',
    children,
  }: Props = $props()
</script>

<div
  class="toggle-btn-group"
  role="group"
  data-orientation={orientation}
>
  {#if children}{@render children()}{/if}
</div>
