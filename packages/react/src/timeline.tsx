import type { HTMLAttributes, ReactNode, Ref } from 'react'
import { cls } from '@umstack/core'
import type { TimelineItemOptions } from '@umstack/core'
import '@umstack/core/css/timeline'

export interface TimelineProps extends HTMLAttributes<HTMLOListElement> {
  label: string
  children?: ReactNode
  ref?: Ref<HTMLOListElement>
}

export function Timeline({
  label,
  className,
  children,
  ref,
  'aria-label': ariaLabel,
  ...rest
}: TimelineProps) {
  return (
    <ol
      ref={ref}
      {...rest}
      className={cls('timeline', className)}
      role="list"
      aria-label={ariaLabel ?? label}
    >
      {children}
    </ol>
  )
}

export interface TimelineItemProps
  extends Omit<TimelineItemOptions, 'title'>,
    Omit<HTMLAttributes<HTMLLIElement>, 'title' | 'color'> {
  title: ReactNode
  children?: ReactNode
  ref?: Ref<HTMLLIElement>
}

export function TimelineItem({
  title,
  time,
  dateTime,
  color,
  current,
  className,
  children,
  ref,
  ...rest
}: TimelineItemProps) {
  return (
    <li
      ref={ref}
      {...rest}
      className={cls('timeline-item', className)}
      data-color={color}
      aria-current={current ? 'step' : undefined}
    >
      <span className="timeline-marker" aria-hidden="true" />
      <p className="timeline-title">{title}</p>
      {(time !== undefined || dateTime !== undefined) && (
        <time className="timeline-time" dateTime={dateTime}>
          {time ?? dateTime}
        </time>
      )}
      {children != null && <div className="timeline-content">{children}</div>}
    </li>
  )
}
