<script lang="ts">
  import '@umstack/core/css/navbar'
  import type { NavbarMaxWidth } from '@umstack/core/types'
  import type { Snippet } from 'svelte'

  interface Props {
    maxWidth?: NavbarMaxWidth
    bordered?: boolean
    blurred?: boolean
    position?: 'static' | 'sticky'
    children?: Snippet
  }

  let {
    maxWidth,
    bordered,
    blurred,
    position,
    children,
  }: Props = $props()
</script>

<header
  class="navbar"
  data-position={position}
  data-max-width={maxWidth}
  data-bordered={bordered ? '' : undefined}
  data-blurred={blurred ? '' : undefined}
>
  <div class="navbar-container">
    {#if children}{@render children()}{/if}
  </div>
</header>
