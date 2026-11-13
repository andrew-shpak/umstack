<script lang="ts">
  import '@umstack/core/css/button'
  import type { ButtonVariant, SemanticColor, Size } from '@umstack/core/types'
  import type { Snippet } from 'svelte'

  interface Props {
    'aria-label'?: string
    'aria-labelledby'?: string
    'aria-describedby'?: string
    variant?: ButtonVariant
    color?: SemanticColor
    size?: Size
    fullWidth?: boolean
    children?: Snippet
  }

  let {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    variant,
    color,
    size,
    fullWidth = false,
    children,
  }: Props = $props()
</script>

<div
    aria-label={ariaLabel}
    aria-labelledby={ariaLabelledby}
    aria-describedby={ariaDescribedby}
  class="btn-group"
  role="group"
  data-variant={variant}
  data-color={color}
  data-size={size}
  data-full-width={fullWidth || undefined}
>
  {#if children}{@render children()}{/if}
</div>
