<script lang="ts">
  import { aspectRatioStyle, cls } from '@umstack/core'
  import type { AspectRatioProps } from './layout.js'
  import '@umstack/core/css/layout'

  let {
    ratio,
    children,
    class: className,
    style,
    ...rest
  }: AspectRatioProps = $props()

  const mergedStyle = $derived.by(() => {
    const vars = aspectRatioStyle({ ratio })
    const parts: string[] = []
    if (vars['--aspect-ratio'] !== undefined) parts.push(`--aspect-ratio: ${vars['--aspect-ratio']}`)
    if (style) parts.push(style)
    return parts.length ? parts.join('; ') : undefined
  })
</script>

<div
  {...rest}
  class={cls('aspect-ratio', className as string | undefined)}
  style={mergedStyle}
>{@render children?.()}</div>
