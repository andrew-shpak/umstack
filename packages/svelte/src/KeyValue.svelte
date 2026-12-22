<script lang="ts">
  import { cls } from '@umstack/core'
  import type { KeyValueProps } from './key-value.js'
  import '@umstack/core/css/key-value'

  let {
    orientation,
    divided,
    children,
    class: className,
    ...rest
  }: KeyValueProps = $props()
</script>

<dl
  {...rest}
  class={cls('key-value', className as string | undefined)}
  data-orientation={orientation}
  data-divided={divided ? '' : undefined}
>{@render children?.()}</dl>
