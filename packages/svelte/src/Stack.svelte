<script lang="ts">
  import { cls, stackStyle } from '@umstack/core'
  import type { StackProps } from './layout.js'
  import '@umstack/core/css/layout'

  let {
    direction,
    gap,
    align,
    justify,
    wrap,
    children,
    class: className,
    style,
    ...rest
  }: StackProps = $props()

  const mergedStyle = $derived.by(() => {
    const vars = stackStyle({ gap })
    const parts: string[] = []
    if (vars['--stack-gap'] !== undefined) parts.push(`--stack-gap: ${vars['--stack-gap']}`)
    if (style) parts.push(style)
    return parts.length ? parts.join('; ') : undefined
  })
</script>

<div
  {...rest}
  class={cls('layout-stack', className as string | undefined)}
  data-direction={direction}
  data-align={align}
  data-justify={justify}
  data-wrap={wrap ? '' : undefined}
  style={mergedStyle}
>{@render children?.()}</div>
