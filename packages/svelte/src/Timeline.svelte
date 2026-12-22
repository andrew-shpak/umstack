<script lang="ts">
  import { cls } from '@umstack/core'
  import type { TimelineProps } from './timeline.js'
  import '@umstack/core/css/timeline'

  let {
    label,
    children,
    class: className,
    ...rest
  }: TimelineProps = $props()
</script>

<ol
  {...rest}
  class={cls('timeline', className as string | undefined)}
  role="list"
  aria-label={rest['aria-label'] ?? label}
>{@render children?.()}</ol>
