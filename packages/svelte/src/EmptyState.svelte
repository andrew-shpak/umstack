<script lang="ts">
  import { onMount } from 'svelte'
  import type { Snippet } from 'svelte'
  import { cls } from '@umstack/core'
  import type { EmptyStateOptions } from '@umstack/core'
  import '@umstack/core/css/empty-state'
  type Props = EmptyStateOptions & {
    title: string
    description?: string
    icon?: Snippet
    action?: Snippet
    children?: Snippet
    class?: string
  }
  let p: Props = $props()
  const id = $props.id()
</script>

<section
  class={cls('empty-state', p.class)}
  data-size={p.size ?? 'default'}
  data-variant={p.variant ?? 'framed'}
  data-shadow={p.shadow}
  data-disable-animation={p.disableAnimation ? '' : undefined}
  aria-labelledby={id + '-title'}
  aria-describedby={p.description ? id + '-description' : undefined}
>
  {#if p.icon != null}<div class="empty-state-icon" aria-hidden="true">
      {@render p.icon?.()}
    </div>{/if}
  <div class="empty-state-body">
    <svelte:element
      this={'h' + (p.headingLevel ?? 3)}
      class="empty-state-title"
      id={id + '-title'}>{p.title}</svelte:element
    >{#if p.description}<p
        class="empty-state-description"
        id={id + '-description'}
      >
        {p.description}
      </p>{/if}
  </div>
  {#if p.action != null || p.children != null}<div class="empty-state-actions">
      {@render p.action?.()}{@render p.children?.()}
    </div>{/if}
</section>
