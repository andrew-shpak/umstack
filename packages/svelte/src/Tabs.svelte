<script lang="ts">
  import '@umstack/core/css/tabs'
  import type { TabsVariant, SemanticColor, Size, Radius } from '@umstack/core/types'
  import type { Snippet } from 'svelte'

  interface Props {
    variant?: TabsVariant
    color?: SemanticColor
    size?: Size
    radius?: Radius
    fullWidth?: boolean
    children?: Snippet
  }

  let {
    variant,
    color,
    size,
    radius,
    fullWidth,
    children,
  }: Props = $props()
</script>

<div
  class="tabs"
  data-variant={variant}
  data-color={color}
  data-size={size}
  data-radius={radius}
  data-full-width={fullWidth ? '' : undefined}
>
  {#if children}{@render children()}{/if}
</div>
