import '@umstack/core/css/accordion'
import { cls } from '@umstack/core'
import type { AccordionVariant, SelectionMode } from '@umstack/core'
import { omit, createContext, useContext, type ParentProps } from 'solid-js'
import type { JSX } from '@solidjs/web'

interface AccordionContextValue {
  compact?: boolean
  disableAnimation?: boolean
  selectionMode?: SelectionMode
}

const AccordionContext = createContext<AccordionContextValue | null>(null)

export interface AccordionProps extends ParentProps {
  variant?: AccordionVariant
  selectionMode?: SelectionMode
  showDivider?: boolean
  compact?: boolean
  disableAnimation?: boolean
  class?: string
  ref?: HTMLDivElement | ((el: HTMLDivElement) => void)
}

export function Accordion(props: AccordionProps) {
  const others = omit(props,
    'variant', 'selectionMode', 'showDivider', 'compact',
    'disableAnimation', 'class', 'children', 'ref'
  )

  const handleToggle = (e: Event) => {
    const item = e.target as HTMLDetailsElement
    if (!item.matches('.accordion-item')) return
    if (props.selectionMode === 'single' && item.open) {
      const root = item.parentElement
      if (!root) return
      const items = root.querySelectorAll<HTMLDetailsElement>('.accordion-item')
      items.forEach((el) => {
        if (el !== item) el.open = false
      })
    }
  }

  return (
    <AccordionContext value={{ compact: props.compact, disableAnimation: props.disableAnimation, selectionMode: props.selectionMode }}>
      <div
        ref={props.ref}
        class={cls('accordion', props.class)}
        data-variant={props.variant}
        data-show-divider={props.showDivider ? 'true' : undefined}
        data-compact={props.compact ? 'true' : undefined}
        {...(props.disableAnimation ? { 'data-disable-animation': '' } : {})}
        onToggle={handleToggle}
        {...others}
      >
        {props.children}
      </div>
    </AccordionContext>
  )
}

export interface AccordionItemProps extends ParentProps {
  itemKey?: string
  title: JSX.Element
  subtitle?: JSX.Element
  disabled?: boolean
  defaultOpen?: boolean
  class?: string
}

export function AccordionItem(props: AccordionItemProps) {
  const others = omit(props,
    'itemKey', 'title', 'subtitle', 'disabled', 'defaultOpen', 'class', 'children'
  )
  const ctx = useContext(AccordionContext)

  return (
    <details
      class={cls('accordion-item', props.class)}
      data-disabled={props.disabled ? 'true' : undefined}
      data-compact={ctx?.compact ? 'true' : undefined}
      {...(ctx?.disableAnimation ? { 'data-disable-animation': '' } : {})}
      open={props.defaultOpen || undefined}
      {...others}
    >
      <summary
        class="accordion-trigger"
        aria-disabled={props.disabled ? 'true' : undefined}
        tabindex={props.disabled ? -1 : undefined}
        onClick={event => { if (props.disabled) event.preventDefault() }}
      >
        <h2 class="accordion-heading">
          <span class="accordion-title-wrapper">
            <span class="accordion-title">{props.title}</span>
            {props.subtitle && <span class="accordion-subtitle">{props.subtitle}</span>}
          </span>
        </h2>
        <span class="accordion-trigger-icon" aria-hidden="true">
          <svg
            aria-hidden="true"
            fill="none"
            height="1em"
            viewBox="0 0 24 24"
            width="1em"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="1.5"
          >
            <path d="M15.5 19l-7-7 7-7" />
          </svg>
        </span>
      </summary>
      <div class="accordion-content">{props.children}</div>
    </details>
  )
}
