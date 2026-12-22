<script lang="ts">
  import { cls } from '@umstack/core'
  import type { TimelineItemProps } from './timeline.js'
  import '@umstack/core/css/timeline'

  let {
    title,
    time,
    dateTime,
    color,
    current,
    children,
    class: className,
    ...rest
  }: TimelineItemProps = $props()
</script>

<li
  {...rest}
  class={cls('timeline-item', className as string | undefined)}
  data-color={color}
  aria-current={current ? 'step' : undefined}
>
  <span class="timeline-marker" aria-hidden="true"></span>
  <div class="timeline-title">{title}</div>
  {#if time}
    <time class="timeline-time" datetime={dateTime}>{time}</time>
  {/if}
  {#if children}
    <div class="timeline-content">{@render children()}</div>
  {/if}
</li>
