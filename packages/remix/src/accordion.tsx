import { on, ref } from '@remix-run/component'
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

export interface AccordionProps extends AccordionSetup {
  class?: string
  children?: RemixNode
}

interface AccordionEntry {
  isOpen: () => boolean
  close: (notify: boolean) => void
}

class AccordionContext extends EventTarget {
  props: AccordionProps = {}
  items = new Set<AccordionEntry>()
  opened(item: AccordionEntry, notify = true) {
    if (this.props.selectionMode !== 'single') return
    for (const other of this.items) if (other !== item && other.isOpen()) other.close(notify)
  }
}

export function Accordion(handle: Handle<AccordionContext>, setup: AccordionSetup = {}) {
  const context = new AccordionContext()
  handle.context.set(context)
  let selectionMode: SelectionMode | undefined
  let initialized = false

  return (props: AccordionProps) => {
    context.props = { ...setup, ...props }
    const { variant, showDivider, compact, disableAnimation, class: className, children } = context.props
    const normalize = !initialized || selectionMode !== context.props.selectionMode
    initialized = true
    selectionMode = context.props.selectionMode
    handle.queueTask(() => {
      if (normalize && context.props.selectionMode === 'single') {
        const first = [...context.items].find(item => item.isOpen())
        if (first) context.opened(first, false)
      }
      context.dispatchEvent(new Event('change'))
    })
    return (
      <div
        class={cls('accordion', className)}
        data-variant={variant}
        data-show-divider={showDivider ? 'true' : undefined}
        data-compact={compact ? 'true' : undefined}
        {...(disableAnimation ? { 'data-disable-animation': '' } : {})}
        mix={[on<HTMLElement, 'keydown'>('keydown', event => {
          const trigger = (event.target as Element).closest<HTMLElement>('.accordion-trigger')
          const root = event.currentTarget
          if (!trigger || trigger.closest('.accordion') !== root || event.target !== trigger) return
          const triggers = Array.from(root.querySelectorAll<HTMLElement>('.accordion-trigger'))
            .filter(item => item.closest('.accordion') === root && item.getAttribute('aria-disabled') !== 'true')
          const index = triggers.indexOf(trigger)
          if (index < 0) return
          let next: number | undefined
          if (event.key === 'ArrowDown') next = (index + 1) % triggers.length
          else if (event.key === 'ArrowUp') next = (index + triggers.length - 1) % triggers.length
          else if (event.key === 'Home') next = 0
          else if (event.key === 'End') next = triggers.length - 1
          if (next === undefined || !triggers[next]) return
          event.preventDefault()
          triggers[next].focus()
        })]}
      >
        {children}
      </div>
    )
  }
}

export interface AccordionItemSetup {
  compact?: boolean
  disableAnimation?: boolean
}

export interface AccordionItemProps extends AccordionItemSetup {
  itemKey?: string
  title: RemixNode
  subtitle?: RemixNode
  disabled?: boolean
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  class?: string
  children?: RemixNode
}

export function AccordionItem(handle: Handle, setup: AccordionItemSetup = {}) {
  const context = handle.context.get(Accordion)
  let current: AccordionItemProps
  let opened = false
  let initialized = false
  let element: HTMLDetailsElement | undefined
  const isOpen = () => current?.open ?? opened
  const setOpen = (next: boolean, notify = true) => {
    if (next === isOpen()) return
    if (current.open === undefined) opened = next
    if (next && current.open === undefined) context?.opened(entry, notify)
    if (notify) current.onOpenChange?.(next)
    if (element) element.open = isOpen()
    handle.update()
  }
  const entry: AccordionEntry = { isOpen, close: notify => setOpen(false, notify) }
  context?.items.add(entry)
  context?.addEventListener('change', () => handle.update(), { signal: handle.signal })
  handle.signal.addEventListener('abort', () => { context?.items.delete(entry); element = undefined }, { once: true })
  const toggle = () => { if (!current.disabled) setOpen(!isOpen()) }

  return (props: AccordionItemProps) => {
    const wasOpen = isOpen()
    const wasInitialized = initialized
    current = { ...setup, ...props }
    if (!initialized) { initialized = true; opened = Boolean(current.defaultOpen) }
    const compact = current.compact ?? context?.props.compact
    const disableAnimation = current.disableAnimation ?? context?.props.disableAnimation
    const {
      itemKey,
      title,
      subtitle,
      disabled,
      class: className,
      children,
    } = current
    const contentId = `${handle.id}-content`
    handle.queueTask(() => {
      if (wasInitialized && !wasOpen && isOpen()) context?.opened(entry, false)
      if (element) element.open = isOpen()
    })
    return (
      <details
        class={cls('accordion-item', className)}
        data-key={itemKey}
        data-disabled={disabled ? 'true' : undefined}
        data-compact={compact ? 'true' : undefined}
        {...(disableAnimation ? { 'data-disable-animation': '' } : {})}
        open={isOpen()}
        mix={[ref((node: HTMLDetailsElement, signal) => {
          element = node
          node.addEventListener('toggle', () => {
            if (node.open === isOpen()) return
            if (current.disabled) { node.open = isOpen(); return }
            setOpen(node.open)
          }, { signal })
        })]}
      >
        <summary class="accordion-trigger" aria-expanded={isOpen()} aria-controls={contentId}
          aria-disabled={disabled || undefined} tabIndex={disabled ? -1 : 0}
          mix={[
            on('click', event => {
              const interactive = (event.target as Element).closest('a, button, input, select, textarea')
              if (interactive) return
              event.preventDefault()
              toggle()
            }),
            on('keydown', event => {
              if (event.target !== event.currentTarget || event.key !== 'Enter' && event.key !== ' ') return
              event.preventDefault()
              toggle()
            }),
          ]}>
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
        <div class="accordion-content" id={contentId}>{children}</div>
      </details>
    )
  }
}
