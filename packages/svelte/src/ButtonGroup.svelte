<script lang="ts">
  import '@umstack/core/css/button'
  import type { ButtonVariant, SemanticColor, Size } from '@umstack/core/types'
  import type { Snippet } from 'svelte'

  interface Props {
    variant?: ButtonVariant
    color?: SemanticColor
    size?: Size
    fullWidth?: boolean
    children?: Snippet
  }

  let {
    variant,
    color,
    size,
    fullWidth = false,
    children,
  }: Props = $props()
</script>

<div
  class="btn-group"
  role="group"
  data-variant={variant}
  data-color={color}
  data-size={size}
  data-full-width={fullWidth || undefined}
>
  {#if children}{@render children()}{/if}
</div>
