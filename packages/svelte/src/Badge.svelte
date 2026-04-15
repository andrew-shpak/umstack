<script lang="ts">
  import '@umstack/core/css/badge'
  import type { BadgeVariant, SemanticColor, Size, BadgePlacement, BadgeShape } from '@umstack/core/types'
  import type { Snippet } from 'svelte'

  interface Props {
    content?: string | number
    variant?: BadgeVariant
    color?: SemanticColor
    size?: Size
    placement?: BadgePlacement
    shape?: BadgeShape
    invisible?: boolean
    dot?: boolean
    showOutline?: boolean
    disableAnimation?: boolean
    children?: Snippet
  }

  let {
    content,
    variant,
    color,
    size,
    placement,
    shape,
    invisible,
    dot,
    showOutline,
    disableAnimation,
    children,
  }: Props = $props()

  let contentStr = $derived(content != null ? String(content) : '')
  let isOneChar = $derived(contentStr.length === 1)
</script>

<div class="badge-wrapper">
  {#if children}{@render children()}{/if}
  <span
    class="badge"
    data-variant={variant}
    data-color={color}
    data-size={size}
    data-placement={placement}
    data-shape={shape}
    data-invisible={invisible ? 'true' : undefined}
    data-show-outline={showOutline === false ? 'false' : undefined}
    data-dot={dot ? '' : undefined}
    data-one-char={isOneChar && !dot ? '' : undefined}
    data-disable-animation={disableAnimation ? '' : undefined}
  >{dot ? '' : contentStr}</span>
</div>
