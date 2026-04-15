<script lang="ts">
  import '@umstack/core/css/card'
  import type { CardRadius, Shadow } from '@umstack/core/types'
  import type { Snippet } from 'svelte'

  interface Props {
    radius?: CardRadius
    shadow?: Shadow
    fullWidth?: boolean
    hoverable?: boolean
    pressable?: boolean
    blurred?: boolean
    footerBlurred?: boolean
    disableAnimation?: boolean
    disabled?: boolean
    children?: Snippet
  }

  let {
    radius,
    shadow,
    fullWidth,
    hoverable,
    pressable,
    blurred,
    footerBlurred,
    disableAnimation,
    disabled,
    children,
  }: Props = $props()
</script>

<div
  class="card"
  data-radius={radius}
  data-shadow={shadow}
  data-full-width={fullWidth ? '' : undefined}
  data-hoverable={hoverable ? '' : undefined}
  data-pressable={pressable ? '' : undefined}
  data-blurred={blurred ? '' : undefined}
  data-footer-blurred={footerBlurred ? '' : undefined}
  data-disable-animation={disableAnimation ? '' : undefined}
  data-disabled={disabled ? 'true' : undefined}
>
  {#if children}{@render children()}{/if}
</div>
