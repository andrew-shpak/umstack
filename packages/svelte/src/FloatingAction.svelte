<script lang="ts">
  import { cls } from '@umstack/core'
  import type { FloatingActionProps } from './floating-action.js'
  import '@umstack/core/css/floating-action'

  let {
    label,
    extended,
    placement,
    color,
    size,
    disabled,
    icon,
    children,
    class: className,
    ...rest
  }: FloatingActionProps = $props()
</script>

<button
  {...rest}
  type="button"
  class={cls('floating-action', className as string | undefined)}
  aria-label={extended ? rest['aria-label'] : (rest['aria-label'] ?? label)}
  data-placement={placement}
  data-color={color}
  data-size={size}
  data-extended={extended ? '' : undefined}
  {disabled}
>
  {#if icon}
    <span class="floating-action-icon" aria-hidden="true">{@render icon()}</span>
  {/if}
  {#if extended}
    <span class="floating-action-label">{label}</span>
  {/if}
  {@render children?.()}
</button>
