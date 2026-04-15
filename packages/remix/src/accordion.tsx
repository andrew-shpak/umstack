import type { Handle, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { AccordionVariant, SelectionMode } from '@umstack/core'
import '@umstack/core/css/accordion'

export interface AccordionSetup {
  variant?: AccordionVariant
  selectionMode?: SelectionMode
  showDivider?: boolean
  compact?: boolean
  disableAnimation?: boolean
}

export interface AccordionProps {
  class?: string
  children?: RemixNode
}

export function Accordion(handle: Handle, setup: AccordionSetup = {}) {
  const { variant, selectionMode, showDivider, compact, disableAnimation } = setup

  return ({ class: className, children }: AccordionProps) => (
    <div
      class={cls('accordion', className)}
      data-variant={variant}
      data-show-divider={showDivider ? 'true' : undefined}
      data-compact={compact ? 'true' : undefined}
      {...(disableAnimation ? { 'data-disable-animation': '' } : {})}
    >
      {children}
    </div>
  )
}

export interface AccordionItemSetup {
  compact?: boolean
  disableAnimation?: boolean
}

export interface AccordionItemProps {
  itemKey?: string
  title: RemixNode
  subtitle?: RemixNode
  disabled?: boolean
  defaultOpen?: boolean
  class?: string
  children?: RemixNode
}

export function AccordionItem(handle: Handle, setup: AccordionItemSetup = {}) {
  const { compact, disableAnimation } = setup

  return ({
    itemKey,
    title,
    subtitle,
    disabled,
    defaultOpen,
    class: className,
    children,
  }: AccordionItemProps) => (
    <details
      class={cls('accordion-item', className)}
      data-key={itemKey}
      data-disabled={disabled ? 'true' : undefined}
      data-compact={compact ? 'true' : undefined}
      {...(disableAnimation ? { 'data-disable-animation': '' } : {})}
      open={defaultOpen || undefined}
    >
      <summary class="accordion-trigger">
        <h2 class="accordion-heading">
          <span class="accordion-title-wrapper">
            <span class="accordion-title">{title}</span>
            {subtitle && <span class="accordion-subtitle">{subtitle}</span>}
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
      <div class="accordion-content">{children}</div>
    </details>
  )
}
