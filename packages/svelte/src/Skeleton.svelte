<script lang="ts">
  import '@umstack/core/css/skeleton'
  import type { Radius } from '@umstack/core/types'
  import type { Snippet } from 'svelte'

  interface Props {
    isLoaded?: boolean
    radius?: Radius
    disableAnimation?: boolean
    children?: Snippet
  }

  let {
    isLoaded = false,
    radius,
    disableAnimation = false,
    children,
  }: Props = $props()
</script>

<div
  class="skeleton"
  data-loaded={isLoaded ? 'true' : undefined}
  data-radius={radius}
  data-disable-animation={disableAnimation || undefined}
>
  {#if children}{@render children()}{/if}
</div>
