<script lang="ts">
  import { onMount } from 'svelte'
  import type { Snippet } from 'svelte'
  import { cls, statDirectionLabels, statDirectionSymbols } from '@umstack/core'
  import type { StatOptions } from '@umstack/core'
  import '@umstack/core/css/stat'
  type Props = StatOptions & {
    label: string
    value: string | number
    description?: string
    trend?: string
    icon?: Snippet
    children?: Snippet
    class?: string
  }
  let p: Props = $props()
  const id = $props.id()
</script>

<div
  role="group"
  class={cls('stat', p.class)}
  data-tone={p.tone ?? 'default'}
  data-variant={p.variant ?? 'card'}
  data-accent-value={p.accentValue ? '' : undefined}
  data-disable-animation={p.disableAnimation ? '' : undefined}
  aria-labelledby={id + '-label'}
  aria-describedby={[
    p.description != null ? id + '-description' : '',
    p.trend != null ? id + '-trend' : '',
  ]
    .filter(Boolean)
    .join(' ') || undefined}
>
  {#if p.icon != null}<span class="stat-icon" aria-hidden="true"
      >{@render p.icon?.()}</span
    >{/if}
  <div class="stat-body">
    <dl class="stat-metric">
      <dt class="stat-label" id={id + '-label'}>{p.label}</dt>
      <dd class="stat-value">{p.value}</dd>
    </dl>
    {#if p.description != null}<p
        class="stat-description"
        id={id + '-description'}
      >
        {p.description}
      </p>{/if}{#if p.trend != null}<p
        class="stat-trend"
        id={id + '-trend'}
        data-direction={p.direction}
      >
        {#if p.direction}<span class="stat-trend-symbol" aria-hidden="true"
            >{statDirectionSymbols[p.direction!]}</span
          ><span class="stat-trend-direction"
            >{statDirectionLabels[p.direction!]}</span
          >{/if}{p.trend}
      </p>{/if}{#if p.children != null}<div class="stat-extra">
        {@render p.children?.()}
      </div>{/if}
  </div>
</div>
