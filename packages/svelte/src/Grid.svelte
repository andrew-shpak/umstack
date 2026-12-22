<script lang="ts">
  import { cls, gridStyle } from '@umstack/core'
  import type { GridProps } from './layout.js'
  import '@umstack/core/css/layout'

  let {
    columns,
    minItemWidth,
    gap,
    children,
    class: className,
    style,
    ...rest
  }: GridProps = $props()

  const vars = $derived(gridStyle({ columns, minItemWidth, gap }))
  const mergedStyle = $derived.by(() => {
    const parts: string[] = []
    if (vars['--grid-columns'] !== undefined) parts.push(`--grid-columns: ${vars['--grid-columns']}`)
    if (vars['--grid-min'] !== undefined) parts.push(`--grid-min: ${vars['--grid-min']}`)
    if (vars['--grid-gap'] !== undefined) parts.push(`--grid-gap: ${vars['--grid-gap']}`)
    if (style) parts.push(style)
    return parts.length ? parts.join('; ') : undefined
  })
</script>

<div
  {...rest}
  class={cls('layout-grid', className as string | undefined)}
  data-auto-fit={vars['--grid-min'] !== undefined ? '' : undefined}
  style={mergedStyle}
>{@render children?.()}</div>
