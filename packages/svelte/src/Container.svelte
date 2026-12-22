<script lang="ts">
  import { cls } from '@umstack/core'
  import type { ContainerProps } from './layout.js'
  import '@umstack/core/css/layout'

  let {
    size,
    flush,
    children,
    class: className,
    ...rest
  }: ContainerProps = $props()
</script>

<div
  {...rest}
  class={cls('layout-container', className as string | undefined)}
  data-size={size}
  data-flush={flush ? '' : undefined}
>{@render children?.()}</div>
