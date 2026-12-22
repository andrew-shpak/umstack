<script lang="ts">
  import { cls } from '@umstack/core'
  import type { SidebarNavProps } from './sidebar-nav.js'
  import '@umstack/core/css/sidebar-nav'

  let {
    label,
    children,
    class: className,
    ...rest
  }: SidebarNavProps = $props()
</script>

<nav
  {...rest}
  class={cls('sidebar-nav', className as string | undefined)}
  aria-label={rest['aria-label'] ?? label}
>{@render children?.()}</nav>
