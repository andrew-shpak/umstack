<script lang="ts">
  import '@umstack/core/css/toggle-button'
  import type { ToggleVariant, SemanticColor, Size } from '@umstack/core/types'
  import type { Snippet } from 'svelte'

  interface Props {
    variant?: ToggleVariant
    color?: SemanticColor
    size?: Size
    isSelected?: boolean
    iconOnly?: boolean
    disabled?: boolean
    disableAnimation?: boolean
    children?: Snippet
  }

  let {
    variant = 'default',
    color = 'default',
    size = 'md',
    isSelected = false,
    iconOnly = false,
    disabled = false,
    disableAnimation = false,
    children,
  }: Props = $props()
</script>

<button
  type="button"
  class="toggle-btn"
  aria-pressed={isSelected ? 'true' : 'false'}
  data-variant={variant}
  data-color={color}
  data-size={size}
  data-selected={isSelected ? 'true' : undefined}
  data-disabled={disabled ? 'true' : undefined}
  data-icon-only={iconOnly || undefined}
  data-disable-animation={disableAnimation || undefined}
  {disabled}
>
  {#if children}{@render children()}{/if}
</button>
