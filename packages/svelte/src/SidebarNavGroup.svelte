<script lang="ts">
  import { untrack } from 'svelte'
  import { cls } from '@umstack/core'
  import type { SidebarNavGroupProps } from './sidebar-nav.js'
  import '@umstack/core/css/sidebar-nav'

  let {
    title,
    defaultOpen,
    open,
    children,
    class: className,
    ...rest
  }: SidebarNavGroupProps = $props()

  const initialOpen = untrack(() => Boolean(defaultOpen))
</script>

<details
  {...rest}
  open={open ?? initialOpen}
  class={cls('sidebar-nav-group', className as string | undefined)}
>
  <summary class="sidebar-nav-title">{title}</summary>
  <div class="sidebar-nav-items">{@render children?.()}</div>
</details>
