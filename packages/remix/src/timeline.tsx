import type { Handle, MixValue, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { TimelineItemOptions } from '@umstack/core'
import '@umstack/core/css/timeline'

export interface TimelineProps {
  /** Names the timeline list. */
  label?: string
  'aria-label'?: string
  'aria-labelledby'?: string
  class?: string
  children?: RemixNode
  mix?: MixValue<HTMLOListElement>
}

export function Timeline(handle: Handle<TimelineProps>) {
  return () => {
    const props = handle.props
    const labelledBy = props['aria-labelledby']
    const ariaLabel = props.label ?? props['aria-label'] ?? (labelledBy ? undefined : 'Timeline')
    return (
      <ol
        class={cls('timeline', props.class)}
        role="list"
        aria-label={ariaLabel}
        aria-labelledby={labelledBy}
        mix={props.mix}
      >
        {props.children}
      </ol>
    )
  }
}

export interface TimelineItemProps extends TimelineItemOptions {
  class?: string
  children?: RemixNode
  mix?: MixValue<HTMLLIElement>
}

export function TimelineItem(handle: Handle<TimelineItemProps>) {
  return () => {
    const props = handle.props
    return (
      <li
        class={cls('timeline-item', props.class)}
        data-color={props.color}
        aria-current={props.current ? 'step' : undefined}
        mix={props.mix}
      >
        <span class="timeline-marker" aria-hidden="true" />
        <p class="timeline-title">{props.title}</p>
        {props.time != null && props.time !== '' && (
          <time class="timeline-time" datetime={props.dateTime}>{props.time}</time>
        )}
        {props.children != null && <div class="timeline-content">{props.children}</div>}
      </li>
    )
  }
}
