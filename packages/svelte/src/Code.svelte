<script lang="ts">
  import '@umstack/core/css/code'
  import type { SemanticColor, Size, Radius } from '@umstack/core/types'
  import type { Snippet } from 'svelte'

  interface Props {
    color?: SemanticColor
    size?: Size
    radius?: Radius
    children?: Snippet
  }

  let {
    color,
    size,
    radius,
    children,
  }: Props = $props()
</script>

<code
  class="code"
  data-color={color}
  data-size={size}
  data-radius={radius}
>
  {#if children}{@render children()}{/if}
</code>
