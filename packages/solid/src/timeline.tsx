import { children, omit, Show } from 'solid-js'
import type { JSX } from '@solidjs/web'
import type { TimelineItemOptions } from '@umstack/core'
import '@umstack/core/css/timeline'

function hasResolvedContent(value: unknown): boolean {
  if (value == null || value === false || value === '') return false
  if (Array.isArray(value)) return value.length > 0
  return true
}

export interface TimelineProps extends Omit<JSX.HTMLAttributes<HTMLOListElement>, 'children'> {
  /** Names the timeline list. */
  label?: string
  children?: JSX.Element
}

export function Timeline(props: TimelineProps) {
  const rest = omit(props, 'label', 'aria-label', 'aria-labelledby', 'class', 'children')
  const labelledBy = () => props['aria-labelledby']
  const ariaLabel = () => props.label ?? props['aria-label'] ?? (labelledBy() ? undefined : 'Timeline')
  return (
    <ol
      {...rest}
      class={['timeline', props.class]}
      role="list"
      aria-label={ariaLabel()}
      aria-labelledby={labelledBy()}
    >
      {props.children}
    </ol>
  )
}

export interface TimelineItemProps extends TimelineItemOptions, Omit<JSX.LiHTMLAttributes<HTMLLIElement>, 'title' | 'color' | 'children'> {
  children?: JSX.Element
}

export function TimelineItem(props: TimelineItemProps) {
  const rest = omit(props, 'title', 'time', 'dateTime', 'color', 'current', 'class', 'children')
  const content = children(() => props.children)
  return (
    <li
      {...rest}
      class={['timeline-item', props.class]}
      data-color={props.color}
      aria-current={props.current ? 'step' : undefined}
    >
      <span class="timeline-marker" aria-hidden="true" />
      <p class="timeline-title">{props.title}</p>
      <Show when={props.time != null && props.time !== ''}>
        <time class="timeline-time" datetime={props.dateTime}>{props.time}</time>
      </Show>
      <Show when={hasResolvedContent(content())}>
        <div class="timeline-content">{content()}</div>
      </Show>
    </li>
  )
}
