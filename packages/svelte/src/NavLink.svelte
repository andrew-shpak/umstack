<script lang="ts">
  import { onMount } from 'svelte'
  import type { Snippet } from 'svelte'
  import { cls } from '@umstack/core'
  import type { NavLinkOptions } from '@umstack/core'
  import '@umstack/core/css/nav-link'
  type Props = NavLinkOptions & {
    onClick?: (event: MouseEvent) => void
    icon?: Snippet
    startContent?: Snippet
    endContent?: Snippet
    children?: Snippet
    class?: string
  }
  let p: Props = $props()
  const id = $props.id()
  function click(event: MouseEvent) {
    if (p.disabled) {
      event.preventDefault()
      event.stopPropagation()
    } else p.onClick?.(event)
  }
  function block(event: MouseEvent | KeyboardEvent) {
    if (
      p.disabled &&
      (!('key' in event) || event.key === 'Enter' || event.key === ' ')
    )
      event.preventDefault()
  }
</script>

<a
  class={cls('nav-link', p.class)}
  href={p.disabled ? undefined : p.href}
  title={p.title}
  aria-label={p.ariaLabel}
  aria-current={p.active ? 'page' : undefined}
  aria-disabled={p.disabled || undefined}
  tabindex={p.disabled ? -1 : undefined}
  data-active={p.active ? 'true' : undefined}
  data-disabled={p.disabled ? 'true' : undefined}
  data-size={p.size}
  data-disable-animation={p.disableAnimation ? '' : undefined}
  onclick={click}
  onauxclick={block}
  onkeydown={block}
  >{#if p.icon != null}<span class="nav-link-icon" aria-hidden="true"
      >{@render p.icon?.()}</span
    >{/if}{#if p.startContent != null}<span class="nav-link-start"
      >{@render p.startContent?.()}</span
    >{/if}<span class="nav-link-label">{@render p.children?.()}</span
  >{#if p.endContent != null}<span class="nav-link-end"
      >{@render p.endContent?.()}</span
    >{/if}</a
>
