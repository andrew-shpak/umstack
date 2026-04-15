import '@umstack/core/css/accordion'
import { cls } from '@umstack/core'
import type { AccordionVariant, SelectionMode } from '@umstack/core'
import { splitProps, createContext, useContext, type ParentProps, type JSX } from 'solid-js'

interface AccordionContextValue {
  compact?: boolean
  disableAnimation?: boolean
  selectionMode?: SelectionMode
}

const AccordionContext = createContext<AccordionContextValue>()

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
  const [local, others] = splitProps(props, [
    'variant', 'selectionMode', 'showDivider', 'compact',
    'disableAnimation', 'class', 'children', 'ref',
  ])

  const handleToggle = (e: Event) => {
    const item = e.target as HTMLDetailsElement
    if (!item.matches('.accordion-item')) return
    if (local.selectionMode === 'single' && item.open) {
      const root = item.parentElement
      if (!root) return
      const items = root.querySelectorAll<HTMLDetailsElement>('.accordion-item')
      items.forEach((el) => {
        if (el !== item) el.open = false
      })
    }
  }

  return (
    <AccordionContext.Provider value={{ compact: local.compact, disableAnimation: local.disableAnimation, selectionMode: local.selectionMode }}>
      <div
        ref={local.ref}
        class={cls('accordion', local.class)}
        data-variant={local.variant}
        data-show-divider={local.showDivider ? 'true' : undefined}
        data-compact={local.compact ? 'true' : undefined}
        {...(local.disableAnimation ? { 'data-disable-animation': '' } : {})}
        onToggle={handleToggle}
        {...others}
      >
        {local.children}
      </div>
    </AccordionContext.Provider>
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
  const [local, others] = splitProps(props, [
    'itemKey', 'title', 'subtitle', 'disabled', 'defaultOpen', 'class', 'children',
  ])
  const ctx = useContext(AccordionContext)

  return (
    <details
      class={cls('accordion-item', local.class)}
      data-disabled={local.disabled ? 'true' : undefined}
      data-compact={ctx?.compact ? 'true' : undefined}
      {...(ctx?.disableAnimation ? { 'data-disable-animation': '' } : {})}
      open={local.defaultOpen || undefined}
      {...others}
    >
      <summary class="accordion-trigger">
        <h2 class="accordion-heading">
          <span class="accordion-title-wrapper">
            <span class="accordion-title">{local.title}</span>
            {local.subtitle && <span class="accordion-subtitle">{local.subtitle}</span>}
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
      <div class="accordion-content">{local.children}</div>
    </details>
  )
}
